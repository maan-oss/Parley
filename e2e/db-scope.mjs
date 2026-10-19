// Work that outlives a transaction must not use the transaction's connection after the pool has taken it back. A timer set
// inside tx(), or a call made without await, runs after the transaction has ended. The pool closes idle connections, and a
// statement handed to a closed connection fails. Here idle connections close after a second, so the late reads run past that.
// Needs DATABASE_URL. Run with: node --experimental-strip-types e2e/db-scope.mjs
process.env.PARLEY_DB_IDLE = "1";
const { one, tx, inTx, close } = await import("../lib/server/pg.ts");

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set");
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// A read started inside the transaction and finished after it ended, past the pool's idle close.
for (let round = 1; round <= 4; round += 1) {
  let late;
  await tx(async () => {
    await one("SELECT 1 AS x");
    late = sleep(1500).then(async () => ({ row: await one("SELECT 2 AS x"), insideTx: inTx() }));
  });
  const got = await late.catch((err) => ({ error: err.code ?? err.message }));
  log(got.row?.x === 2 && got.insideTx === false, `round ${round}: a read started in a transaction and finished after it ends works`, JSON.stringify(got));
}

// A transaction started from that late work is a new one, and it commits.
const value = await tx(async () => (await one("SELECT 3 AS x")).x);
log(value === 3, "a transaction after the first one has ended runs and returns its value", String(value));

// Inside a transaction the scope is open, and a nested call joins it.
const nested = await tx(async () => ({ inside: inTx(), joined: (await tx(async () => (await one("SELECT 4 AS x")).x)) }));
log(nested.inside === true && nested.joined === 4, "inside a transaction, the scope is open and a nested call joins it", JSON.stringify(nested));

await close();
if (failed > 0) {
  console.log(`${failed} check(s) failed.`);
  process.exit(1);
}
console.log("All database scope checks passed.");
