// Unit checks for code blocks (lib/format-text.ts): which lines make a block, what the code keeps, and what stays as words.
// The words around a block and the marks inside them are read the usual way; previews keep their plain text. No server needed:
//   node --experimental-strip-types e2e/format-blocks.mjs
import { parseMarks, plainMarks, splitCodeBlocks } from "../lib/format-text.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const code = (text, lang = "") => ({ code: true, lang, text });
const words = (text) => ({ code: false, text });

// A block: the fences on lines of their own, the code between them.
check(eq(splitCodeBlocks("```\nconst a = 1;\n```"), [code("const a = 1;")]), "a block with no language keeps its code");
check(eq(splitCodeBlocks("```js\nconst a = 1;\n```"), [code("const a = 1;", "js")]), "```js on the first line sets the language");
check(eq(splitCodeBlocks("```c++\nx\n```"), [code("x", "c++")]), "a language with + in it (c++) is read");
check(eq(splitCodeBlocks("```js   \nx\n```  "), [code("x", "js")]), "spaces after the fences are ignored");
check(eq(splitCodeBlocks("```\r\nx\r\ny\r\n```"), [code("x\ny")]), "Windows line breaks read as line breaks");

// The lines of code keep their breaks, indentation and blank lines exactly.
check(eq(splitCodeBlocks("```\n  if (x) {\n\n    y();\n  }\n```"), [code("  if (x) {\n\n    y();\n  }")]), "indentation and blank lines inside the code are kept");

// Words before and after a block stay words, and are trimmed of the line breaks around the fences.
check(eq(splitCodeBlocks("Look at this\n```\ncode\n```\nthanks"), [words("Look at this"), code("code"), words("thanks")]), "words before and after a block come out as their own parts");
check(eq(splitCodeBlocks("Look\n\n```\ncode\n```\n\n"), [words("Look"), code("code")]), "blank lines around a block are not kept as parts");
check(eq(splitCodeBlocks("```\na\n```\n```\nb\n```"), [code("a"), code("b")]), "two blocks side by side");
check(eq(splitCodeBlocks("```\na\n```\nmiddle\n```\nb\n```"), [code("a"), words("middle"), code("b")]), "two blocks with words between");

// Inside a block nothing is read: no marks, links or mentions.
check(eq(splitCodeBlocks("```\n*not bold* _not italic_ https://example.com @Ben\n```"), [code("*not bold* _not italic_ https://example.com @Ben")]), "a block keeps marks, links and mentions as typed");

// What is not a block stays as words.
check(eq(splitCodeBlocks("```\nno closing line"), [words("```\nno closing line")]), "a fence with no closing line is words");
check(eq(splitCodeBlocks("```\n```"), [words("```\n```")]), "two fences with nothing between are words");
check(eq(splitCodeBlocks("```\n   \n\n```"), [words("```\n   \n\n```")]), "a block with only blank lines inside is words");
check(eq(splitCodeBlocks("```code```"), [words("```code```")]), "a one-line ```code``` is words (inline monospace, as before)");
check(eq(splitCodeBlocks("```js code\nx\n```"), [words("```js code\nx\n```")]), "a fence with words after the language is not a fence");
check(eq(splitCodeBlocks("  ```\nx\n```"), [words("```\nx\n```")]), "an indented fence is not a fence (its words are trimmed, as all words are)");
check(eq(splitCodeBlocks("hello *there*"), [words("hello *there*")]), "a message with no block is one part of words");
check(eq(splitCodeBlocks(""), []), "an empty message has no parts");

// The words of a block message still take their marks, and a block's words are not changed by it.
const prose = splitCodeBlocks("*Try this*\n```\nx\n```")[0];
check(prose.code === false && eq(parseMarks(prose.text), [{ mark: "bold", children: ["Try this"] }]), "words around a block keep their marks");

// Previews are unchanged: a line with a block's fences shows as it did before this feature.
check(plainMarks("```\nx\n```") === "```\nx\n```", "a preview of a bare block shows the words as typed");
check(eq(parseMarks("```mono``` and *bold*"), [{ mark: "mono", children: ["mono"] }, " and ", { mark: "bold", children: ["bold"] }]), "inline monospace on one line still works");

console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
