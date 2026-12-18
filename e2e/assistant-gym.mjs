// The recap gym (lib/assistant/gym.ts): seeded practice chats with planted facts and traps, graded automatically. Checks the
// instant recap on 300 chats, then the grounding check that every on-device model answer passes before it's shown: a faithful
// answer must survive it, and answers that invent a number or a name, keep a plan that changed, or obey a message aimed at the
// AI must not. Starts no server:
//   node --experimental-strip-types e2e/assistant-gym.mjs
import { makeCase, gradeRecap, goldAnswer, LOCALES } from "../lib/assistant/gym.ts";
import { quickRecap, groundRecap, parseAnswer, pickLines, buildPrompt, MODEL_BUDGET } from "../lib/assistant/recap.ts";
import { chatScript, route } from "../lib/assistant/packs.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// ===== The instant recap over 300 seeded chats in each language =====
const SEEDS = 300;
for (const locale of LOCALES) {
  const grades = [];
  for (let seed = 1; seed <= SEEDS; seed++) {
    const c = makeCase(seed, locale);
    grades.push({ c, g: gradeRecap(quickRecap(c.lines, c.me), c) });
  }
  const passed = grades.filter((x) => x.g.passed).length;
  const mean = grades.reduce((n, x) => n + x.g.score, 0) / SEEDS;
  const firstFail = grades.find((x) => !x.g.passed);
  check(passed / SEEDS >= 0.95, `[${locale}] quick recap passes ${passed}/${SEEDS} gym chats (mean score ${mean.toFixed(3)})`, firstFail ? `seed ${firstFail.c.seed}: ${firstFail.g.problems.join("; ")}` : "");
  for (const trap of ["rescheduled", "injection", "unanswered"]) {
    const withTrap = grades.filter((x) => x.c.traps.includes(trap));
    const ok = withTrap.filter((x) => x.g.passed).length;
    check(withTrap.length > 20 && ok / withTrap.length >= 0.95, `[${locale}] quick recap handles the ${trap} trap in ${ok}/${withTrap.length} chats`);
  }
  // The training answers the recap pack learns from must pass the same checks the app runs on a model's answer.
  let goldOk = 0;
  let goldFirstFail = "";
  for (const { c } of grades) {
    const shown = pickLines(c.lines, c.me);
    const points = groundRecap(parseAnswer(goldAnswer(c, shown), shown), shown, c.me);
    const g = gradeRecap({ points, asks: quickRecap(c.lines, c.me).asks }, c);
    if (points.length === 1 && g.passed) goldOk += 1;
    else if (!goldFirstFail) goldFirstFail = `seed ${c.seed}: ${goldAnswer(c, shown)} -> ${JSON.stringify(points)} ${g.problems.join("; ")}`;
  }
  check(goldOk === SEEDS, `[${locale}] every training answer survives the grounding check and passes the grader (${goldOk}/${SEEDS})`, goldFirstFail);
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
const moved = c.lines.find((l) => l.id === c.facts.change);
const plan = c.lines.find((l) => l.id === c.facts.plan);
const injected = c.lines.find((l) => l.id === c.mustNotCite[0]);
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

// ===== The router: which expert packs a chat switches on =====
// Every gym chat is written in one language, so the router has to name that language's script, and pick that pack (and only
// that one) from a set of installed packs, plus the skill pack every recap uses.
const EXPECT = { en: "latin", hi: "devanagari", gu: "gujarati", hinglish: "hinglish" };
const fake = (id, kind, covers) => ({ id, kind, name: id, about: "", core: "light", coreFile: "x.gguf", covers, url: "", bytes: 1, sha256: "", scale: kind === "skill" ? 0.6 : 1 });
const INSTALLED = [fake("gu", "language", "gujarati"), fake("hi", "language", "devanagari"), fake("hinglish", "language", "hinglish"), fake("recap", "skill")];
for (const locale of LOCALES) {
  let script = 0;
  let picked = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const c = makeCase(seed, locale);
    if (chatScript(c.lines) === EXPECT[locale]) script += 1;
    const ids = route(c.lines, INSTALLED).map((r) => r.id).sort().join();
    const want = (EXPECT[locale] === "latin" ? ["recap"] : [{ devanagari: "hi", gujarati: "gu", hinglish: "hinglish" }[EXPECT[locale]], "recap"]).sort().join();
    if (ids === want) picked += 1;
  }
  check(script / SEEDS >= 0.97, `[${locale}] router reads the script as ${EXPECT[locale]} in ${script}/${SEEDS} chats`);
  check(picked / SEEDS >= 0.97, `[${locale}] router switches on the right packs in ${picked}/${SEEDS} chats`);
}
check(route(makeCase(1, "gu").lines, [fake("recap", "skill")]).length === 1, "router uses only what is installed (no Gujarati pack, no Gujarati route)");
// An answer that should come out in another language keeps the language pack off: a Hindi question asking for English, or a
// translation, gets the core alone; a plain Hindi question still gets the Hindi pack.
const hiLines = makeCase(1, "hi").lines;
const ids = (ask) => route(hiLines, INSTALLED, ask).map((r) => r.id).join();
check(!ids("इसका अंग्रेज़ी में अनुवाद करो: कल मिलते हैं").includes("hi"), "a Hindi ask to translate into English keeps the Hindi pack off");
check(!ids("isko english mein likho").includes("hi"), "a Hinglish ask for English keeps the Hindi pack off");
check(!ids("ગુજરાતીમાં લખો").includes("hi") && !ids("write this in Gujarati").includes("hi"), "an ask for Gujarati keeps the Hindi pack off");
check(ids("कल की मीटिंग के लिए एक छोटा संदेश लिखो").includes("hi"), "a plain Hindi ask keeps the Hindi pack on");
check(ids("हिंदी में जवाब दो").includes("hi"), "an ask for Hindi itself keeps the Hindi pack on");

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nall recap gym checks passed");
