// Tailwind for the webpack build (`next build --webpack`). The Turbopack build reads
// Tailwind through the rule in next.config.ts. Without this file, webpack ships the
// stylesheet with no utility classes, and the page renders unstyled.
import path from "node:path";

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // The text size setting: words grow, boxes don't.
    [path.join(process.cwd(), "postcss-text-size.cjs")]: {},
  },
};

export default config;
