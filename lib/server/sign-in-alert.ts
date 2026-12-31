// Security notifications (Settings → Account → Security): when an account signs in on a new browser or phone, every other
// device it is signed in on gets an alert at once, Parley open or not, naming the new device. The first sign-in of a new
// account alerts nobody, since there is no other device yet. Off in settings, nothing is sent.
import { all } from "./pg";
import { markOf } from "./at-rest";
import { readDoc } from "./docs";
import { pushEvenIfOpen } from "./push";
import { t } from "../i18n";
import { parseLang } from "../i18n/languages";
import { sessionEnded, type SessionKind } from "../session-policy";

export async function alertNewSignIn(userId: string, sessionId: string, device: string, ip: string | null): Promise<void> {
  try {
    const others = await all<{ created_at: number; last_seen: number; kind: SessionKind; ip_mark: string | null }>("SELECT created_at, last_seen, kind, ip_mark FROM sessions WHERE user_id = ? AND id <> ?", [userId, sessionId]);
    // A session that has run out is not another device (lookupSession keeps its row until its browser comes back).
    if (!others.some((o) => !sessionEnded(o.kind, o.created_at, Date.now(), o.last_seen))) return;
    const doc = await readDoc(userId);
    if (!doc || doc.settings.securityAlerts === false) return;
    const lang = parseLang(doc.settings.language);
    // An address is unfamiliar when the account has been signed in from other addresses and not from this one. Sessions without
    // an address (made before addresses were kept, or with none sent) count for neither.
    // Addresses are kept sealed, so they are compared by their marks (lib/server/at-rest.ts).
    const known = others.map((o) => o.ip_mark).filter((a): a is string => !!a);
    const unfamiliar = ip !== null && known.length > 0 && !known.includes(markOf(ip, "ip"));
    await pushEvenIfOpen(userId, {
      title: t(lang, "settings.security.alertTitle"),
      body: unfamiliar && ip ? t(lang, "settings.security.alertNewAddress", { device, ip }) : t(lang, "settings.security.alertBody", { device: ip ? `${device} · ${ip}` : device }),
      tag: `sign-in-${sessionId}`,
      url: "/settings/devices",
    });
  } catch (err) {
    console.error("sign-in alert failed", err);
  }
}

// Something that decides who can get into the account changed: every device it is signed in on hears of it at once, so a change
// someone else made (at an unlocked computer, say) isn't found out about weeks later.
export async function alertSecurityChange(userId: string, what: "passkey" | "twoStepOff" | "password" | "recovery"): Promise<void> {
  try {
    const doc = await readDoc(userId);
    if (!doc || doc.settings.securityAlerts === false) return;
    const lang = parseLang(doc.settings.language);
    await pushEvenIfOpen(userId, {
      title: t(lang, "settings.security.change.title"),
      body: `${t(lang, `settings.security.change.${what}`)} ${t(lang, "settings.security.change.notYou")}`,
      tag: `security-${what}`,
      url: "/settings/devices",
    });
  } catch (err) {
    console.error("security alert failed", err);
  }
}
