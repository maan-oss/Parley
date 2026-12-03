import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { CapacitorConfig } from "@capacitor/cli";

// The Parley app: Parley's own web app in a native shell. The shell opens a running Parley server, so the phone must be
// able to reach it. Set PARLEY_APP_URL to that server's address before syncing (https in a release build). The default
// is the address an Android emulator uses for the computer it runs on, with the server on port 3100.
const url = process.env.PARLEY_APP_URL ?? "http://10.0.2.2:3100";

// The page the shell shows when the server can't be reached and nothing is kept on the phone yet (native-www/offline.html)
// goes back to the server by itself, so it is told the server's address, and the words of its one button in every language
// Parley speaks (read from lib/i18n, common.tryAgain). Written each time the app is synced.
function writeOfflinePage() {
  const labels: Record<string, string> = {};
  const root = path.join(process.cwd(), "lib", "i18n");
  const read = (file: string) => /^\s*tryAgain:\s*("(?:[^"\\]|\\.)*")/m.exec(readFileSync(file, "utf8"))?.[1];
  const en = read(path.join(root, "ns", "common.ts"));
  if (en) labels.en = JSON.parse(en);
  for (const code of readdirSync(path.join(root, "lang"))) {
    try {
      const label = read(path.join(root, "lang", code, "common.ts"));
      if (label) labels[code] = JSON.parse(label);
    } catch {
      // A language without the file keeps the English.
    }
  }
  writeFileSync(
    path.join(process.cwd(), "native-www", "app-url.js"),
    `// Written by capacitor.config.ts when the app is synced.\nwindow.PARLEY_APP_URL = ${JSON.stringify(url)};\nwindow.PARLEY_TRY_AGAIN = ${JSON.stringify(labels)};\n`,
  );
}
try {
  writeOfflinePage();
} catch {
  // Without it, the offline page still waits and goes back; it only can't name its button.
}

const config: CapacitorConfig = {
  appId: "app.parley.messenger",
  appName: "Parley",
  webDir: "native-www",
  server: {
    url,
    cleartext: url.startsWith("http://"),
    // When the server can't be reached and the app has nothing kept to open from (its first launch without a network).
    errorPath: "offline.html",
  },
  // The app's sessions are told apart from a browser's by this mark in the user agent (lib/session-policy.ts APP_MARK): a
  // browser's session ends after six hours, the app keeps its own.
  android: { appendUserAgent: " ParleyApp" },
  ios: { appendUserAgent: " ParleyApp" },
  // Android's bars and keyboard are the app's own to fit round (MainActivity.keyboardOverPage): Capacitor's own handling made
  // room for the keys by shortening the page, which is what the app now avoids.
  plugins: { SystemBars: { insetsHandling: "disable" } },
};

export default config;
