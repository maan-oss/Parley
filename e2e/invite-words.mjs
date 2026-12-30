// lib/invite-words.ts: an event described in a line, read into a plan's name, time, place and scene (no server).
import fs from "node:fs";
import { registerHooks } from "node:module";
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (s.startsWith(".")) return next(`${s}.ts`, c); throw e; } } });
const { readInvite } = await import("../lib/invite-words.ts");
const { now, cases } = JSON.parse(fs.readFileSync(new URL("./invite-words-cases.json", import.meta.url), "utf8"));
let bad = 0;
for (const c of cases) {
  const g = readInvite(c.say, new Date(now).getTime());
  const want = { title: c.title, start: c.start ? new Date(c.start).getTime() : undefined, place: c.place, scene: c.scene };
  const got = { title: g.title, start: g.start, place: g.place, scene: g.cover - 52 };
  const ok = Object.keys(want).every((k) => want[k] === got[k]);
  if (!ok) bad++;
  console.log(ok ? "ok" : "FAIL", c.say, ok ? "" : JSON.stringify({ ...got, start: got.start && new Date(got.start).toString().slice(0, 21) }));
}
console.log(bad ? `${bad} FAILED` : "ALL PASSED");
process.exit(bad ? 1 : 0);
