// Writes the Android app's copy of the chip patterns (lib/chips.ts) into Kotlin, so both apps read the same words:
//   node --experimental-strip-types scripts/chips-kotlin.mjs
import { writeFileSync } from "node:fs";
const { CHIP_PATTERNS } = await import("../lib/chips.ts");

// A Kotlin raw string can't hold $ followed by a name, or three quotes; none of the patterns has the latter.
const raw = (s) => `"""${s.replace(/\$/g, '${"$"}')}"""`;
const rx = ({ source, fold }) => `Regex(${raw(source)}${fold ? ", setOf(RegexOption.IGNORE_CASE)" : ""})`;
const out = `// Written by scripts/chips-kotlin.mjs from lib/chips.ts. Don't edit: change the website's rules and run the script.
package app.parley.android.ui.thread

internal object ChipPatterns {
    val rules: List<Pair<String, Regex>> = listOf(
${CHIP_PATTERNS.rules.map((r) => `        "${r.id}" to ${rx(r)},`).join("\n")}
    )
    val money: List<Regex> = listOf(
${CHIP_PATTERNS.money.map((r) => `        ${rx(r)},`).join("\n")}
    )
    val upi = Regex(${raw(CHIP_PATTERNS.upi)})
    val join = Regex(${raw(CHIP_PATTERNS.join)}, setOf(RegexOption.IGNORE_CASE))
}
`;
writeFileSync(new URL("../native/android/app/src/main/java/app/parley/android/ui/thread/ChipPatterns.kt", import.meta.url), out);
console.log(`chips: ${CHIP_PATTERNS.rules.length} rules, ${CHIP_PATTERNS.money.length} amounts written`);
