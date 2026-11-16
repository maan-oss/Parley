// A link to a map. It goes to the phone's maps app (or Google Maps), not into a browser, so it never waits in a link sheet.
// Kept apart from lib/link-check.ts and its long lists, which load with the link sheet: the app's frame needs this from its
// first screen (lib/native/browser.ts).
export function isMapLink(url: URL): boolean {
  if (/(^|\.)google\.[a-z.]+$/.test(url.hostname) && url.pathname.startsWith("/maps")) return true;
  return url.hostname === "maps.app.goo.gl" || url.hostname === "maps.google.com";
}
