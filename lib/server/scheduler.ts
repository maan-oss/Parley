import { parseLang, t } from "../i18n";
import { sweepPlans } from "./plans";
import { normaliseState } from "../defaults";
import { all, one, run } from "./pg";
import { moveLegacyMessages, pruneGone } from "./docs";
import { clearEnvelopes, clearGroupEnvelopes } from "./envelopes";
import { sweepArchive } from "./archive";
import { expireFiles, sweepWanted } from "./file-supply";
import { moveColdMedia } from "./cold-media";
import { pushToUser } from "./push";
import { sweepStatuses } from "./statuses";
import { deliverDue } from "./scheduled";
import { deliverDueChannelPosts } from "./channel-schedule";
import { sweepOldPosts } from "./channels";
import { sweepWatchers } from "./channel-comments";
import { deliverDueStatuses } from "./scheduled-statuses";
import { sweepStaleUploads } from "./uploads";
import { sweepStaleBackups } from "./cloud-backup";
import { sweepAttempts } from "./security";
import { sweepOutreach } from "./outreach";
import { sweepClosedAccounts } from "./closed-accounts";
import { sweepGuests } from "./guests";
import { inAnyCall } from "./calls";
import { sweepGroupData } from "./sender-keys";
import { sweepFamily } from "./family";
import type { State } from "../types";

// Reminders for scheduled calls: five minutes before, and for ten minutes after the start time. Reminders to call
// someone back after a missed call, when their time comes.
// Runs inside the Node server (see instrumentation.ts). People with Parley open get an in-app reminder instead.
// The alert is written in the language saved in the person's own settings (the one their app shows), so the
// service worker can show it as it comes.
// The same tick clears out status updates once they are a day old, abandoned uploads, and expired sign-in attempt counts.
// Scheduled messages, channel posts and status updates booked for later go on their own tick, every five seconds, so each goes
// within about that of its time. The 30-second tick also drops the channel comment sheets that have stopped saying they are open.

type Globals = typeof globalThis & { __parleyScheduler?: ReturnType<typeof setInterval>; __parleyDue?: ReturnType<typeof setInterval>; __parleyNextDue?: Map<string, { version: string; next: number }> };
const g = globalThis as Globals;

// A timer's job runs to its end before the next one starts, as each did when the database was synchronous.
function once(job: () => Promise<void>): () => void {
  let running = false;
  return () => {
    if (running) return;
    running = true;
    void job().finally(() => {
      running = false;
    });
  };
}

// When a copy next has something to say: the first of its reminders, calls (five minutes before) and call-backs still to come,
// or within their ten minutes now.
export function nextDue(doc: Pick<State, "reminders" | "scheduled" | "callbacks">, now: number): number {
  let next = Infinity;
  const at = (time: number, ahead = 0) => {
    if (time >= now - 10 * 60_000) next = Math.min(next, time - ahead);
  };
  for (const r of doc.reminders ?? []) at(r.at);
  for (const c of doc.scheduled ?? []) at(c.at, 5 * 60_000);
  for (const r of doc.callbacks ?? []) at(r.at);
  return next;
}

async function tick() {
  const now = Date.now();
  // Only the saved copies whose latest scheduled call is not yet 10 minutes past (docs.call_at, kept by writeDoc).
  const waiting = await all<{ user_id: string; version: string }>("SELECT user_id, xmin::text AS version FROM docs WHERE call_at IS NOT NULL AND call_at >= ?", [now - 10 * 60_000]);
  const looked = (g.__parleyNextDue ??= new Map());
  const there = new Set(waiting.map((w) => w.user_id));
  for (const id of looked.keys()) if (!there.has(id)) looked.delete(id);
  // A copy unchanged since it was last read, with nothing due before its next time, isn't read again: a call booked for next
  // week had its person's whole copy read twice a minute until then.
  const ids = waiting.filter((w) => {
    const known = looked.get(w.user_id);
    return !known || known.version !== w.version || known.next <= now;
  });
  const versions = new Map(ids.map((w) => [w.user_id, w.version]));
  const rows: { user_id: string; json: string }[] = [];
  for (let i = 0; i < ids.length; i += 200) rows.push(...(await all<{ user_id: string; json: string }>("SELECT user_id, json FROM docs WHERE user_id = ANY(?::text[])", [ids.slice(i, i + 200).map((w) => w.user_id)])));
  for (const row of rows) {
    // One copy that doesn't read must not stop the others from being checked.
    let doc: State;
    try {
      doc = normaliseState(JSON.parse(row.json) as State);
    } catch {
      continue;
    }
    looked.set(row.user_id, { version: versions.get(row.user_id) ?? "", next: nextDue(doc, now) });
    // Reminders about messages and events: the alert's words are sealed for the person's own devices (Reminder in
    // lib/types.ts), so the push carries them sealed, with a plain "Reminder" for a device that can't open them. The service
    // worker opens them on the device (public/sw.js).
    for (const r of doc.reminders ?? []) {
      if (doc.settings.notifications.reminders === false) break;
      if (r.at > now || r.at < now - 10 * 60_000) continue;
      const first = await one<{ key: string }>("INSERT INTO call_reminders (key, sent_at) VALUES (?, ?) ON CONFLICT (key) DO NOTHING RETURNING key", [`rem:${row.user_id}:${r.id}`, now]);
      if (!first) continue;
      const lang = parseLang(doc.settings.language);
      void pushToUser(row.user_id, {
        title: t(lang, "chats.reminder.alertTitle"),
        body: t(lang, "chats.reminder.alertBody"),
        tag: `rem-${r.id}`,
        url: `/chats?reminder=${encodeURIComponent(r.id)}`,
        sealed: r.cipher,
      });
    }
    if (!doc.settings.notifications.calls || doc.settings.notifications.reminders === false) continue;
    for (const call of doc.scheduled) {
      const key = `${row.user_id}:${call.id}`;
      const minutes = (call.at - now) / 60_000;
      if (minutes > 5 || minutes < -10) continue;
      // Recorded before the alert goes out. Only the first machine to record a reminder sends it.
      const first = await one<{ key: string }>("INSERT INTO call_reminders (key, sent_at) VALUES (?, ?) ON CONFLICT (key) DO NOTHING RETURNING key", [key, now]);
      if (!first) continue;
      const lang = parseLang(doc.settings.language);
      const who = doc.users[call.userId]?.name.split(" ")[0] ?? t(lang, "calls.link.someone");
      void pushToUser(row.user_id, {
        title: t(lang, call.media === "video" ? "calls.reminder.videoWith" : "calls.reminder.voiceWith", { name: who }),
        body: minutes > 0.5 ? t(lang, "calls.reminder.startsIn", { count: Math.round(minutes) }) : t(lang, "calls.schedule.startingNow"),
        tag: `sched-${call.id}`,
        url: "/calls",
      });
    }
    // Reminders to call someone back, set on a missed call: when their time comes, for up to ten minutes after.
    for (const r of doc.callbacks ?? []) {
      if (r.at > now || r.at < now - 10 * 60_000) continue;
      const first = await one<{ key: string }>("INSERT INTO call_reminders (key, sent_at) VALUES (?, ?) ON CONFLICT (key) DO NOTHING RETURNING key", [`back:${row.user_id}:${r.id}`, now]);
      if (!first) continue;
      const lang = parseLang(doc.settings.language);
      const person = doc.users[r.userId];
      const name = person?.name ?? t(lang, "calls.link.someone");
      const chat = doc.chats.find((c) => c.kind === "direct" && c.memberIds.includes(r.userId) && !c.exited);
      void pushToUser(row.user_id, {
        title: t(lang, "calls.callback.dueTitle", { name }),
        body: t(lang, r.media === "video" ? "calls.callback.alertVideo" : "calls.callback.alertVoice", { name: name.split(" ")[0] }),
        tag: `back-${r.id}`,
        url: chat ? `/chats/${chat.id}` : "/calls",
      });
    }
  }
  await run("DELETE FROM call_reminders WHERE sent_at < ?", [now - 2 * 24 * 60 * 60_000]);
}

// Stops the timers (on shutdown). A tick already running finishes first.
export function stopScheduler() {
  if (g.__parleyScheduler) clearInterval(g.__parleyScheduler);
  if (g.__parleyDue) clearInterval(g.__parleyDue);
  g.__parleyScheduler = undefined;
  g.__parleyDue = undefined;
}

let guestsSweptAt = 0;
let groupsSweptAt = 0;

export function startScheduler() {
  if (g.__parleyScheduler) return;
  // Copies saved before messages had rows move over in the background, a few at a time, and the work stops when done.
  const moveOlder = async () => {
    try {
      if ((await moveLegacyMessages(50)) > 0) setImmediate(() => void moveOlder());
    } catch (err) {
      console.error("moving older copies", err);
    }
  };
  setTimeout(() => void moveOlder(), 1000);
  g.__parleyScheduler = setInterval(
    once(async () => {
      try {
        await tick();
      } catch (err) {
        console.error("scheduler", err);
      }
      try {
        await sweepStatuses();
      } catch (err) {
        console.error("status sweep", err);
      }
      // Family links a week past the teen's request to end them, and ones never confirmed (lib/server/family.ts).
      try {
        await sweepFamily();
      } catch (err) {
        console.error("family sweep", err);
      }
      // Envelopes past PARLEY_ENVELOPE_KEEP_DAYS (lib/server/envelopes.ts), a few seconds' worth each tick.
      try {
        await clearEnvelopes();
        await clearGroupEnvelopes();
      } catch (err) {
        console.error("envelope sweep", err);
      }
      // Old, quiet messages leave the table for bundles in the blob store (lib/server/archive.ts), a few people each tick.
      try {
        await sweepArchive();
      } catch (err) {
        console.error("archive sweep", err);
      }
      try {
        await sweepStaleUploads();
        await sweepStaleBackups();
        await sweepAttempts();
        await sweepWatchers();
      } catch (err) {
        console.error("upload and attempt sweep", err);
      }
      // Group messages' sealed copies nobody keeps any more, and old group session records, every ten minutes. The notes of
      // removed messages that delta sync reads (lib/server/sync.ts) go after 30 days, at the same time.
      if (Date.now() - groupsSweptAt > 10 * 60_000) {
        groupsSweptAt = Date.now();
        try {
          await sweepGroupData();
          await moveColdMedia();
          // Message files nobody has opened for PARLEY_MEDIA_KEEP_DAYS leave the server; devices that kept them can send
          // them back (lib/server/file-supply.ts).
          await expireFiles();
          await sweepWanted();
          await pruneGone();
          await sweepOutreach();
          await sweepClosedAccounts();
          // Plans a month past their last time (lib/server/plans.ts).
          await sweepPlans();
        } catch (err) {
          console.error("group sweep", err);
        }
      }
      // Guest accounts (call links without an account) older than a day, every ten minutes.
      if (Date.now() - guestsSweptAt > 10 * 60_000) {
        guestsSweptAt = Date.now();
        try {
          const live = new Set<string>();
          for (const { id } of await all<{ id: string }>("SELECT id FROM users WHERE id LIKE 'gu\\_%' ESCAPE '\\'")) if (await inAnyCall(id)) live.add(id);
          await sweepGuests((id) => live.has(id));
        } catch (err) {
          console.error("guest sweep", err);
        }
      }
    }),
    30_000,
  );
  g.__parleyDue = setInterval(
    once(async () => {
      // Booked status updates go first, so the notes to the people one mentions (scheduled messages, due just after it) find it there.
      try {
        await deliverDueStatuses();
      } catch (err) {
        console.error("scheduled status updates", err);
      }
      try {
        await deliverDue();
      } catch (err) {
        console.error("scheduled messages", err);
      }
      // Channel posts booked for later go on the same tick (lib/server/channel-schedule.ts).
      try {
        await deliverDueChannelPosts();
        await sweepOldPosts();
      } catch (err) {
        console.error("scheduled channel posts", err);
      }
    }),
    5_000,
  );
}
