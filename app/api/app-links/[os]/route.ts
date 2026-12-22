// What lets the Parley app open Parley's links itself (components/parley/app-links.tsx): the files Android and the iPhone
// read from this server to trust the app with its addresses. Served at /.well-known/assetlinks.json and
// /.well-known/apple-app-site-association (next.config.ts). Each is there only once the operator has said which app is
// theirs: PARLEY_ANDROID_CERT_SHA256 (the release key's SHA-256 fingerprints, comma-separated) and PARLEY_IOS_APP_ID (the
// team id and bundle id, TEAMID.app.parley.messenger). Without them the links open in the browser, as before.

const ANDROID_PACKAGE = "app.parley.messenger";
// The links the app takes: invites to a group, contacts' codes, call links, channels and communities.
const PATHS = ["/join/*", "/add/*", "/call-link/*", "/channels/*", "/c/*", "/communities/*"];

const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });

export async function GET(_request: Request, { params }: { params: Promise<{ os: string }> }) {
  const { os } = await params;
  if (os === "android") {
    const prints = (process.env.PARLEY_ANDROID_CERT_SHA256 ?? "")
      .split(",")
      .map((p) => p.trim().toUpperCase())
      .filter((p) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(p));
    if (prints.length === 0) return new Response(null, { status: 404 });
    // Opening Parley's links, and using the site's passkeys and saved sign-ins inside the app.
    return json([{ relation: ["delegate_permission/common.handle_all_urls", "delegate_permission/common.get_login_creds"], target: { namespace: "android_app", package_name: ANDROID_PACKAGE, sha256_cert_fingerprints: prints } }]);
  }
  if (os === "apple") {
    const app = (process.env.PARLEY_IOS_APP_ID ?? "").trim();
    if (!/^[A-Z0-9]{10}\.[A-Za-z0-9.-]+$/.test(app)) return new Response(null, { status: 404 });
    return json({ applinks: { details: [{ appIDs: [app], components: PATHS.map((p) => ({ "/": p })) }] } });
  }
  return new Response(null, { status: 404 });
}
