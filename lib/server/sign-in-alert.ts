// Security notifications (Settings → Account → Security): when an account signs in on a new browser or phone, every other
// device it is signed in on gets an alert at once, Parley open or not, naming the new device. The first sign-in of a new
// account alerts nobody, since there is no other device yet. Off in settings, nothing is sent.
import { all } from "./pg";
import { readDoc } from "./docs";
import { pushEvenIfOpen } from "./push";
import { t } from "../i18n";
import { parseLang } from "../i18n/languages";
import { sessionEnded, type SessionKind } from "../session-policy";

export async function alertNewSignIn(userId: string, sessionId: string, device: string): Promise<void> {
  try {
    const others = await all<{ created_at: number; kind: SessionKind }>("SELECT created_at, kind FROM sessions WHERE user_id = ? AND id <> ?", [userId, sessionId]);
    // A session that has run out is not another device (lookupSession keeps its row until its browser comes back).
    if (!others.some((o) => !sessionEnded(o.kind, o.created_at))) return;
    const doc = await readDoc(userId);
    if (!doc || doc.settings.securityAlerts === false) return;
    const lang = parseLang(doc.settings.language);
    await pushEvenIfOpen(userId, {
      title: t(lang, "settings.security.alertTitle"),
      body: t(lang, "settings.security.alertBody", { device }),
      tag: `sign-in-${sessionId}`,
      url: "/settings/devices",
    });
  } catch (err) {
    console.error("sign-in alert failed", err);
  }
}
