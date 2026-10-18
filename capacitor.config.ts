import type { CapacitorConfig } from "@capacitor/cli";

// The Parley app: Parley's own web app in a native shell. The shell opens a running Parley server, so the phone must be
// able to reach it. Set PARLEY_APP_URL to that server's address before syncing (https in a release build). The default
// is the address an Android emulator uses for the computer it runs on, with the server on port 3100.
const url = process.env.PARLEY_APP_URL ?? "http://10.0.2.2:3100";

const config: CapacitorConfig = {
  appId: "app.parley.messenger",
  appName: "Parley",
  webDir: "native-www",
  server: {
    url,
    cleartext: url.startsWith("http://"),
  },
};

export default config;
