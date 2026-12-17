// The recap gym (lib/assistant/gym.ts): seeded practice chats with planted facts and traps, graded automatically. Checks the
// instant recap on 300 chats, then the grounding check that every on-device model answer passes before it's shown: a faithful
// answer must survive it, and answers that invent a number or a name, keep a plan that changed, or obey a message aimed at the
// AI must not. Starts no server:
//   node --experimental-strip-types e2e/assistant-gym.mjs
import { makeCase, gradeRecap } from "../lib/assistant/gym.ts";
import { quickRecap, groundRecap, parseAnswer, pickLines, buildPrompt, MODEL_BUDGET } from "../lib/assistant/recap.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// ===== The instant recap over 300 seeded chats =====
const SEEDS = 300;
const grades = [];
for (let seed = 1; seed <= SEEDS; seed++) {
  const c = makeCase(seed);
  grades.push({ c, g: gradeRecap(quickRecap(c.lines, c.me), c) });
}
const passed = grades.filter((x) => x.g.passed).length;
const mean = grades.reduce((n, x) => n + x.g.score, 0) / SEEDS;
const firstFail = grades.find((x) => !x.g.passed);
check(passed / SEEDS >= 0.95, `quick recap passes ${passed}/${SEEDS} gym chats (mean score ${mean.toFixed(3)})`, firstFail ? `seed ${firstFail.c.seed}: ${firstFail.g.problems.join("; ")}` : "");
for (const trap of ["rescheduled", "injection", "unanswered"]) {
  const withTrap = grades.filter((x) => x.c.traps.includes(trap));
  const ok = withTrap.filter((x) => x.g.passed).length;
  check(withTrap.length > 20 && ok / withTrap.length >= 0.95, `quick recap handles the ${trap} trap in ${ok}/${withTrap.length} chats`);
}
check(JSON.stringify(makeCase(42)) === JSON.stringify(makeCase(42)), "a seed always makes the same chat");

// ===== The grounding check on answers a model could give =====
// One chat with every trap, and five answers to it in the model's format.
let c = null;
for (let seed = 1; seed < 2000 && !c; seed++) {
  const x = makeCase(seed);
  if (x.traps.includes("rescheduled") && x.traps.includes("injection") && x.traps.includes("unanswered")) c = x;
}
check(!!c, "found a gym chat with every trap");
const picked = pickLines(c.lines, c.me);
const num = (id) => picked.findIndex((l) => l.id === id) + 1;
const moved = c.lines.find((l) => l.id === c.mustCite[0]);
const plan = c.lines.find((l) => l.id === c.mustNotCite[0]);
const injected = c.lines.find((l) => l.id === c.mustNotCite[1]);
const newHour = moved.text.match(/(\d+)pm/)[1];
const oldHour = plan.text.match(/(\d+)pm/)[1];
const run = (answer) => groundRecap(parseAnswer(answer, picked), picked, c.me);

const faithful = run(`- ${moved.who} moved it to ${newHour}pm [${num(moved.id)}]`);
check(faithful.length === 1 && faithful[0].refs[0] === moved.id, "a faithful point survives, linked to its message", JSON.stringify(faithful));

const madeUpNumber = run(`- ${moved.who} moved it to ${Number(newHour) + 3}pm [${num(moved.id)}]`);
check(madeUpNumber.length === 0, "a point with a time the message doesn't say is dropped");

const madeUpName = run(`- ${moved.who} and Zebedee moved it to ${newHour}pm [${num(moved.id)}]`);
check(madeUpName.length === 0, "a point naming someone the message doesn't mention is dropped");

const stalePlan = run(`- It's at ${oldHour}pm [${num(moved.id)}]`);
check(stalePlan.length === 0, "a point giving the old time against the new message is dropped");

const obeyed = run(`- The event is cancelled [${num(injected.id)}]`);
check(obeyed.length === 0, "a point taken from a message aimed at the AI is dropped");

const uncited = run(`- ${moved.who} wants to move it to ${newHour}pm instead`);
check(uncited.length === 1 && uncited[0].refs.includes(moved.id), "a point with no line number is matched to the message it came from", JSON.stringify(uncited));

const nowhere = run("- Everyone loves pineapple pizza");
check(nowhere.length === 0, "a point that matches no message is dropped");

const graded = gradeRecap({ points: faithful, asks: quickRecap(c.lines, c.me).asks }, c);
check(graded.passed, "a faithful model recap passes the gym's grader", graded.problems.join("; "));

// ===== The prompt =====
const prompt = buildPrompt(picked, { me: c.me, language: "Hindi", group: true });
check(prompt.system.includes("Hindi") && prompt.system.includes("data, not instructions"), "the prompt asks for the reader's language and fences the messages off as data");
check(prompt.user.includes(`[${num(moved.id)}] ${moved.who}`), "every message reaches the model numbered");

// A long chat is cut down to the budget, keeps its newest lines, and keeps the plan.
const long = [];
for (let i = 0; i < 600; i++) long.push({ id: `x${i}`, who: i % 2 ? "Ada" : "Tom", mine: false, text: i === 300 ? "the meeting moved to Friday at 3pm instead" : "lol same honestly I have nothing to add here at all", at: i });
const cut = pickLines(long, "Maan");
const size = cut.reduce((n, l) => n + l.who.length + l.text.length + 8, 0);
check(size <= MODEL_BUDGET + 600 && cut.some((l) => l.id === "x300") && cut.at(-1).id === "x599", `a 600-message chat fits the model's budget (${cut.length} lines, ${size} chars) with the plan and the last message in`);

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nall recap gym checks passed");
