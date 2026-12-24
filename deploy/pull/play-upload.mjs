// Sends an app bundle to Google Play with Google's own publishing API, using nothing but Node.
//   node play-upload.mjs <service account key.json> <folder with parley.aab and play.json>
// play.json: { "package": "app.parley.messenger", "track": "alpha", "name": "2.18.0", "code": 40, "keep": [9], "notes": { "en-GB": "..." } }
// keep: earlier versions that stay in the release for phones the new one does not run on.
// Only testing tracks are allowed here: a release to everyone is made by hand in Play Console.
import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
const [keyFile, dir] = process.argv.slice(2);
const key = JSON.parse(readFileSync(keyFile, "utf8"));
const plan = JSON.parse(readFileSync(path.join(dir, "play.json"), "utf8"));
const die = (m) => { console.error(m); process.exit(1); };
if (plan.track === "production") die("production is not published from here");
if (Object.values(plan.notes ?? {}).some((n) => [...n].length > 500)) die("notes over 500 characters");
const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const claim = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: key.client_email, scope: "https://www.googleapis.com/auth/androidpublisher", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3000 })}`;
const signed = `${claim}.${createSign("RSA-SHA256").update(claim).sign(key.private_key, "base64url")}`;
const token = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signed }) }).then((r) => r.json());
if (!token.access_token) die(`sign-in refused: ${token.error ?? "unknown"}`);
const ROOT = "https://androidpublisher.googleapis.com";
const app = `/androidpublisher/v3/applications/${plan.package}`;
async function ask(method, url, body, type = "application/json") {
  const r = await fetch(ROOT + url, { method, headers: { Authorization: `Bearer ${token.access_token}`, ...(body ? { "Content-Type": type } : {}) }, body: body && type === "application/json" ? JSON.stringify(body) : body, signal: AbortSignal.timeout(900_000) });
  const text = await r.text();
  if (!r.ok) { let m = text; try { m = JSON.parse(text).error.message; } catch {} die(`${r.status} ${String(m).slice(0, 300)}`); }
  return text ? JSON.parse(text) : {};
}
const edit = (await ask("POST", `${app}/edits`, {})).id;
const bundle = await ask("POST", `/upload${app}/edits/${edit}/bundles?uploadType=media`, readFileSync(path.join(dir, "parley.aab")), "application/octet-stream");
if (bundle.versionCode !== plan.code) die(`the bundle is version ${bundle.versionCode}, not ${plan.code}`);
await ask("PUT", `${app}/edits/${edit}/tracks/${plan.track}`, { track: plan.track, releases: [{ name: `${plan.code} (${plan.name})`, versionCodes: [...(plan.keep ?? []), plan.code].map(String), status: "completed", releaseNotes: Object.entries(plan.notes ?? {}).map(([language, text]) => ({ language, text })) }] });
await ask("POST", `${app}/edits/${edit}:commit`);
console.log(`sent ${plan.code} to ${plan.track}`);
