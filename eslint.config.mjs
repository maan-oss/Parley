import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // A query returns a Promise now. A missed await must fail the lint, not pass silently.
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { "@typescript-eslint": tseslint.plugin },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      // A handler that returns a Promise (an async server call) is fine on an attribute such as onClick.
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // A second build kept beside the running one (PARLEY_DIST_DIR, as the deploy script does with .next-next).
    ".next-*/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The encryption binding: its Rust build output, and the glue wasm-bindgen writes (crypto/build.sh).
    "crypto/target/**",
    "crypto/pkg/**",
    "lib/e2e/wasm/**",
    // Local working files (git-excluded, from earlier sessions): scripts and captures, not source.
    "scratchpad/**",
    // Native app projects (Capacitor): their build output and copied web files are generated, not source.
    "android/**",
    "ios/**",
    // MediaPipe's own build of its WebAssembly loader, served as it is (lib/video-effects).
    "public/video-effects/wasm/**",
  ]),
]);

export default eslintConfig;
