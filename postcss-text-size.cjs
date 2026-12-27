// The text size setting (Settings, Appearance). Every font size and line height the stylesheet sets in px or rem is multiplied by
// --text-grow (app/globals.css), so all words grow or shrink together while boxes, keys and gaps keep the size they were drawn at.
// (The root's own font size did this once: gaps are in rem and most words in px, so boxes grew and what was in them didn't.)
// Sizes in em, % or a keyword follow their parent already and are left alone, as is the PDF page's text layer.
const LENGTH = /^-?[\d.]+(px|rem)$/;
const NAMED = /^(var\(--(text-[a-z0-9]+|nf|msg-text)\b|clamp\(|calc\(var\(--msg-text)/;
const plugin = () => ({
  postcssPlugin: "parley-text-size",
  OnceExit(root) {
    root.walkDecls(/^(font-size|line-height|--tw-leading)$/, (d) => {
      const v = d.value.trim();
      if (v.includes("--text-grow") || v.includes("--text-scale-factor")) return;
      if (/^0(px|rem)?$/.test(v)) return;
      const sized = LENGTH.test(v) || (d.prop === "font-size" ? NAMED.test(v) : /^calc\(var\(--spacing\)/.test(v));
      // A page's title is large already, and shares its line with keys: it grows only a little (--text-grow-large).
      const large = d.prop === "font-size" && /px$/.test(v) && parseFloat(v) >= 26;
      if (sized) d.value = `calc(${v} * var(${large ? "--text-grow-large" : "--text-grow"}, 1))`;
    });
  },
});
plugin.postcss = true;
module.exports = plugin;
