import postgres from "postgres";
import { AsyncLocalStorage } from "node:async_hooks";

// The database: Postgres (Supabase in production, a local Postgres in tests). These helpers keep the shape of the SQL the
// server has always used: `?` placeholders, one function per statement, and a transaction that runs a function as one
// atomic write. Everything is async now, because the database is across a network.
//
// Every write transaction runs as SERIALIZABLE. Two transactions that read and change the same rows can't both commit:
// the database makes one wait or fails it, and it is run again. Transactions that touch different rows run side by side,
// so the app's write rate isn't capped by one lock. Single statements need no transaction.
//
// Because a transaction can run more than once, nothing it sends out (events to open tabs, pushes, timers) happens inside
// it. Those calls go through afterCommit(), which runs them once the transaction has committed.

type Row = Record<string, unknown>;
type Sql = postgres.Sql<{ int8: number }>;
type Globals = typeof globalThis & { __parleySql?: Sql };
const g = globalThis as Globals;

// Serialization failure and deadlock: the database rolled the transaction back, so running it again is safe.
const RETRY_CODES = new Set(["40001", "40P01"]);
// A connection that dropped during a transaction: the server rolled that transaction back, so running it again is safe.
const TX_RETRY_CODES = new Set([...RETRY_CODES, "CONNECTION_DESTROYED", "CONNECTION_CLOSED"]);
// Raised when a statement was handed to a connection that had already closed (the pool closes idle ones). The statement
// never reached the database, so running it again on a fresh connection is safe.
const NEVER_SENT = "CONNECTION_DESTROYED";
const MAX_ATTEMPTS = 200;

// The connection, made once per server process. DATABASE_URL is the Postgres address (Supabase's connection string).
function connect(): Sql {
  if (g.__parleySql) return g.__parleySql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Point it at the Postgres database (Supabase's connection string).");
  const sql = postgres(url, {
    // Supabase's pooler can't reuse prepared statements, so none are prepared.
    prepare: false,
    // "Already exists, skipping" notices from the idempotent schema (db.ts) are routine, so they aren't logged.
    onnotice: () => {},
    max: Number(process.env.PARLEY_DB_POOL ?? 10),
    // Seconds an unused connection is kept before the pool closes it. PARLEY_DB_IDLE exists so a test can close them quickly.
    idle_timeout: Number(process.env.PARLEY_DB_IDLE ?? 20),
    connect_timeout: 15,
    // Integers come back as numbers. Timestamps in milliseconds fit well inside a JavaScript number.
    types: {
      int8: { to: 20, from: [20], serialize: (value: number) => String(value), parse: (value: string) => Number(value) },
    },
  });
  g.__parleySql = sql;
  return sql;
}

// The transaction this code runs inside, if any. Statements inside tx() use it without being passed it. The scope ends when
// the function given to tx() finishes. Work that outlives it (a timer set inside, or a call made without await) carries the
// scope along, but by then its connection has been returned to the pool, so it must go back to the pool too.
// `versions`: each copy's version as this transaction has read it (docs.ts entryOf), kept where it can't change under it: any copy
// under a serializable transaction (`still`), and one whose row this transaction has locked.
type Versions = { map: Map<string, string>; still: boolean; locked: Set<string> };
type Scope = { sql: Sql; open: boolean; versions: Versions };
const inTransaction = new AsyncLocalStorage<Scope>();
// The sends waiting for the enclosing transaction to commit. Set while a top-level transaction runs.
const pendingSends = new AsyncLocalStorage<(() => void)[]>();
// What to undo in memory if the enclosing transaction is rolled back (see ifRolledBack). One list per attempt.
const pendingUndos = new AsyncLocalStorage<(() => void)[]>();

// The transaction's connection, while its scope is still open. Otherwise undefined.
function openScope(): Sql | undefined {
  const scope = inTransaction.getStore();
  return scope?.open ? scope.sql : undefined;
}

// The versions this transaction has read. Undefined outside one.
export function txVersions(): Versions | undefined {
  const scope = inTransaction.getStore();
  return scope?.open ? scope.versions : undefined;
}

// True inside tx(), where effects must wait for the commit (see afterCommit).
export function inTx(): boolean {
  return openScope() !== undefined;
}

// Runs fn once the enclosing transaction has committed, in the order given. Outside a transaction it runs now.
export function afterCommit(fn: () => void): void {
  const queue = pendingSends.getStore();
  if (queue) queue.push(fn);
  else fn();
}

// Runs fn if the enclosing transaction is rolled back (before it is tried again), for something kept in memory by this
// attempt alone: a copy saved in it. Other transactions running at the same time keep theirs. Outside a transaction it does
// nothing, as there is nothing to undo.
export function ifRolledBack(fn: () => void): void {
  pendingUndos.getStore()?.push(fn);
}

// Runs fn outside any transaction it was started from: work in the background that goes on after the answer. Left inside, its reads and
// writes would share the transaction's one connection, and be undone with it.
export function detached<T>(fn: () => T): T {
  return inTransaction.exit(() => pendingSends.exit(() => pendingUndos.exit(fn)));
}

// Turns the `?` placeholders into Postgres's $1, $2, … Cached per statement text. A `?` inside a quoted string is left alone.
const positional = new Map<string, string>();
function toPositional(text: string): string {
  const known = positional.get(text);
  if (known !== undefined) return known;
  let n = 0;
  let quoted = false;
  let out = "";
  for (const ch of text) {
    if (ch === "'") quoted = !quoted;
    out += ch === "?" && !quoted ? `$${++n}` : ch;
  }
  positional.set(text, out);
  return out;
}

function handle(): Sql {
  return openScope() ?? connect();
}

// Runs one statement. Outside a transaction, a statement that met a connection the pool had just closed is run again.
async function attempt<T>(run: () => Promise<T>): Promise<T> {
  for (let n = 1; ; n += 1) {
    try {
      return await run();
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      if (code !== NEVER_SENT || n >= 3 || openScope()) throw err;
      await new Promise((done) => setTimeout(done, 20 * n));
    }
  }
}

// Every row a statement returns.
export async function all<T = Row>(text: string, params: readonly unknown[] = []): Promise<T[]> {
  const rows = await attempt(() => handle().unsafe(toPositional(text), params as never[]));
  return [...rows] as unknown as T[];
}

// The first row, or undefined when there is none.
export async function one<T = Row>(text: string, params: readonly unknown[] = []): Promise<T | undefined> {
  const rows = await all<T>(text, params);
  return rows[0];
}

// A statement that changes rows. `changes` is how many rows it touched.
export async function run(text: string, params: readonly unknown[] = []): Promise<{ changes: number }> {
  const res = await attempt(() => handle().unsafe(toPositional(text), params as never[]));
  return { changes: res.count ?? 0 };
}

// Runs the function as one atomic write. Rolls back if it throws.
// Called inside another tx(), it joins that transaction. A transaction that fails because its connection dropped is run
// again from the start: the database has already undone whatever it had written.
// `readCommitted` is for a write that keeps itself in order with row locks (lib/server/docs.ts, mutateDoc): serializable
// isolation watches whole index pages, so many people's copies saved at once (a big group's message) collided with each
// other and were run again and again, though none touched another's rows.
export async function tx<T>(fn: () => Promise<T>, options: { readCommitted?: boolean } = {}): Promise<T> {
  if (openScope()) return fn();
  const level = options.readCommitted ? "isolation level read committed" : "isolation level serializable";
  for (let attemptNo = 1; ; attemptNo += 1) {
    const sends: (() => void)[] = [];
    const undos: (() => void)[] = [];
    try {
      const out = await pendingSends.run(sends, () =>
        pendingUndos.run(undos, () => connect().begin(level, (trx) => {
          const scope: Scope = { sql: trx as unknown as Sql, open: true, versions: { map: new Map(), still: !options.readCommitted, locked: new Set() } };
          return inTransaction.run(scope, async () => {
            try {
              return await fn();
            } finally {
              scope.open = false;
            }
          });
        })),
      );
      // Committed: now the sends go out, in the order they were made.
      for (const send of sends) {
        try {
          send();
        } catch (err) {
          console.error("after commit", err);
        }
      }
      return out as T;
    } catch (err) {
      // Anything kept in memory by the rolled-back attempt is dropped before the transaction runs again.
      for (const undo of undos) {
        try {
          undo();
        } catch (e) {
          console.error("undoing after a rollback", e);
        }
      }
      const code = (err as { code?: string } | null)?.code;
      if (!code || !TX_RETRY_CODES.has(code) || attemptNo >= MAX_ATTEMPTS) throw err;
      // A short, random wait spreads out transactions that collided, so they don't collide again in step.
      await new Promise((done) => setTimeout(done, Math.random() * Math.min(60, 2 + attemptNo * 2)));
    }
  }
}

// Runs SQL that has no parameters, such as a whole schema. Several statements may be given at once.
export async function exec(text: string): Promise<void> {
  await connect().unsafe(text);
}

// Runs SQL that has no parameters in one transaction, after taking a Postgres advisory lock with the given key. Two server
// processes that start at once take turns on it: the second waits for the first to commit, then finds the schema in place.
// Without the lock both run the schema's ALTER statements together and deadlock.
export async function execLocked(lockKey: number, text: string): Promise<void> {
  await connect().begin(async (trx) => {
    await trx`SELECT pg_advisory_xact_lock(${lockKey})`;
    await trx.unsafe(text);
  });
}

// Closes the connection. Scripts and tests call it when they finish.
export async function close(): Promise<void> {
  if (!g.__parleySql) return;
  const sql = g.__parleySql;
  g.__parleySql = undefined;
  await sql.end({ timeout: 5 });
}
