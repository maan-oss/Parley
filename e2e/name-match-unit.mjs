// Unit checks for matching a typed name to a person in lib/name-match.ts (English, Chinese, pinyin). No server needed:
//   node --experimental-strip-types e2e/name-match-unit.mjs
import { loadNamePinyin, namePinyinReady, rankNames, resolveName, scoreName } from "../lib/name-match.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const ben = { id: "a", name: "Ben Pin" };
const bento = { id: "b", name: "Bento" };
const xiaoming = { id: "c", name: "小明" };
const mingming = { id: "d", name: "明明" };
const jose = { id: "e", name: "José Silva" };
const people = [ben, bento, xiaoming, mingming, jose];

// Written forms work before the pinyin tables are loaded.
check(!namePinyinReady(), "the pinyin tables wait until they are needed");
check(scoreName("ben", "Ben Pin") === 97, "a whole word matches", `${scoreName("ben", "Ben Pin")}`);
check(scoreName("benpin", "Ben Pin") === 100, "the words run together", `${scoreName("benpin", "Ben Pin")}`);
check(scoreName("pi", "Ben Pin") === 90, "a word start matches", `${scoreName("pi", "Ben Pin")}`);
check(scoreName("xyz", "Ben Pin") === 0, "an unrelated name scores nothing");
check(scoreName("jose", "José Silva") === 97, "accents are ignored (José is jose)", `${scoreName("jose", "José Silva")}`);
check(scoreName("明", "小明") === 80, "a Chinese character inside a name matches", `${scoreName("明", "小明")}`);
check(scoreName("小明", "小明") === 95, "the whole Chinese name matches", `${scoreName("小明", "小明")}`);
check(resolveName("明", people) === null, "one character alone is not enough to pick someone");
check(resolveName("ben", people)?.id === "a", "a clear English match is picked", resolveName("ben", people)?.name);

// With the pinyin tables loaded, Chinese names are matched by their sound.
await loadNamePinyin();
check(namePinyinReady(), "the pinyin tables load");
check(scoreName("ming", "小明") === 97, "Ming finds 小明 (a whole syllable)", `${scoreName("ming", "小明")}`);
check(scoreName("min", "小明") === 90, "Min finds 小明 (a syllable start)", `${scoreName("min", "小明")}`);
check(scoreName("xiaoming", "小明") === 100, "xiaoming finds 小明", `${scoreName("xiaoming", "小明")}`);
check(scoreName("xiao ming", "小明") === 100, "xiao ming (spaced) finds 小明", `${scoreName("xiao ming", "小明")}`);
check(scoreName("xiao", "小明") === 97, "xiao finds 小明", `${scoreName("xiao", "小明")}`);
check(scoreName("xm", "小明") === 75, "the initials xm find 小明", `${scoreName("xm", "小明")}`);
check(resolveName("xiaoming", people)?.id === "c", "the best match is picked", resolveName("xiaoming", people)?.name);
check(resolveName("ming", [xiaoming, mingming]) === null, "two people equally close to Ming: no one is picked");
check(resolveName("ming", [xiaoming, bento]) === xiaoming, "one Ming is picked when only one fits");

const ranked = rankNames("ming", people).map((p) => p.name);
check(ranked[0] === "小明" && ranked.includes("明明"), "the ranking puts the best person first", ranked.join(", "));
check(rankNames("zzz", people).length === 0, "nobody fits nothing");
check(rankNames("", people).length === 0, "an empty search lists nobody");

if (failed > 0) {
  console.log(`${failed} FAILED`);
  process.exit(1);
}
console.log("OK: all name matching checks pass");
