// Reads and writes the test server's Postgres database, for the e2e checks that look behind the app.
// DATABASE_URL is the same address the test server uses. Queries take `?` placeholders, as the app's own code does,
// and their values follow the query as arguments: db.one("SELECT id FROM users WHERE handle = ?", handle).
import postgres from "postgres";

export const DB_URL = process.env.DATABASE_URL || null;

// `?` becomes $1, $2, … outside quoted text.
function positional(text) {
  let n = 0;
  let quoted = false;
  let out = "";
  for (const ch of text) {
    if (ch === "'") quoted = !quoted;
    out += ch === "?" && !quoted ? `$${++n}` : ch;
  }
  return out;
}

// Opens one connection, runs fn with the query helpers, and closes the connection afterwards.
//   db.all(text, ...params) → every row
//   db.one(text, ...params) → the first row, or undefined
//   db.run(text, ...params) → { changes }
export async function withDb(fn) {
  if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the test server's database");
  const sql = postgres(DB_URL, {
    prepare: false,
    max: 1,
    idle_timeout: 5,
    connect_timeout: 15,
    // Integers come back as numbers, as they do in the app.
    types: { int8: { to: 20, from: [20], serialize: (v) => String(v), parse: (v) => Number(v) } },
  });
  const db = {
    async all(text, ...params) {
      return [...(await sql.unsafe(positional(text), params))];
    },
    async one(text, ...params) {
      return (await db.all(text, ...params))[0];
    },
    async run(text, ...params) {
      const res = await sql.unsafe(positional(text), params);
      return { changes: res.count ?? 0 };
    },
  };
  try {
    return await fn(db);
  } finally {
    await sql.end({ timeout: 5 });
  }
}
