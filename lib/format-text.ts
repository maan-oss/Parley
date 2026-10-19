// WhatsApp's text marks: *bold*, _italic_, ~strikethrough~ and ```monospace```. A mark opens before a character
// that isn't a space and closes after one that isn't, and neither end can touch a letter or digit, so 2*3*4 and
// snake_case_name stay as they are. Bold, italic and strikethrough can nest, each around its own words;
// monospace is taken as written. A mark never runs across a line break.

export type Mark = "bold" | "italic" | "strike" | "mono";
export type Inline = string | { mark: Mark; children: Inline[] };

const WORD = "\\p{L}\\p{N}";
const ruleFor = (ch: string) => {
  const c = ch === "*" ? "\\*" : ch;
  return new RegExp(`(?<![${WORD}${c}])${c}(?=\\S)([^${c}\\n]*?\\S)${c}(?![${WORD}${c}])`, "u");
};
const MONO = /```(\S(?:[\s\S]*?\S)?)```/;
const RULES: { mark: Exclude<Mark, "mono">; re: RegExp }[] = [
  { mark: "bold", re: ruleFor("*") },
  { mark: "italic", re: ruleFor("_") },
  { mark: "strike", re: ruleFor("~") },
];

// The text split into plain words and marked runs. Each run's words are split again for the marks nested inside it.
export function parseMarks(text: string, depth = 0): Inline[] {
  const out: Inline[] = [];
  let rest = text;
  while (rest.length) {
    let best: { index: number; length: number; node: Inline } | null = null;
    const mono = MONO.exec(rest);
    if (mono) best = { index: mono.index, length: mono[0].length, node: { mark: "mono", children: [mono[1]] } };
    if (depth < 4) {
      for (const rule of RULES) {
        const m = rule.re.exec(rest);
        if (m && (!best || m.index < best.index)) {
          best = { index: m.index, length: m[0].length, node: { mark: rule.mark, children: parseMarks(m[1], depth + 1) } };
        }
      }
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.index > 0) out.push(rest.slice(0, best.index));
    out.push(best.node);
    rest = rest.slice(best.index + best.length);
  }
  return out;
}

// The same words with their marks taken away, for a line that shows no formatting: a chat list's preview, an alert.
export function plainMarks(text: string): string {
  const words = (nodes: Inline[]): string => nodes.map((n) => (typeof n === "string" ? n : words(n.children))).join("");
  return words(parseMarks(text));
}

// A code block: a line of ``` on its own, or ``` with a language after it (```js), the lines of code, and a line of ```
// to close it. The code is taken as written: no marks, links or mentions inside it. A fence with no closing line, or
// with nothing but blank lines inside, is ordinary words. The words around blocks come back trimmed, without empty parts.
export type Part = { code: false; text: string } | { code: true; lang: string; text: string };

const OPEN_FENCE = /^```([A-Za-z0-9_+#.-]{0,24})[ \t]*$/;
const CLOSE_FENCE = /^```[ \t]*$/;

export function splitCodeBlocks(body: string): Part[] {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const parts: Part[] = [];
  let words: string[] = [];
  const pushWords = () => {
    const text = words.join("\n").trim();
    if (text) parts.push({ code: false, text });
    words = [];
  };
  let i = 0;
  while (i < lines.length) {
    const open = OPEN_FENCE.exec(lines[i]);
    if (open) {
      let close = i + 1;
      while (close < lines.length && !CLOSE_FENCE.test(lines[close])) close += 1;
      const code = lines.slice(i + 1, close);
      if (close < lines.length && code.some((line) => line.trim() !== "")) {
        pushWords();
        parts.push({ code: true, lang: open[1], text: code.join("\n") });
        i = close + 1;
        continue;
      }
    }
    words.push(lines[i]);
    i += 1;
  }
  pushWords();
  return parts;
}
