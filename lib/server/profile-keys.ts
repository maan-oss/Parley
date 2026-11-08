import { all, one, run, tx } from "./pg";
import { MOTION_MAX_BYTES } from "@/lib/photo-path";
import { emit } from "./bus";
import { docPrivacy } from "./docs";
import { contactListOf } from "./contacts";
import { checkEnvelope, copyOrNull, type DeviceInfo } from "./e2e";
import { removeMedia } from "./uploads";
import { MAX_ENVELOPE_CHARS, type Envelope } from "../e2e/envelope";
import { failure, type Failure } from "../i18n/errors";
import type { Op } from "../ops";
import type { Visibility } from "../types";

// Sealed profiles, the server's side (lib/e2e/profile.ts is the browser's). A person's about line, and the references to their
// photo and banner (each with its file's key), are sealed under their profile key, which only browsers hold. The key goes to
// each person the owner's privacy choices let see the profile, in an envelope to that person's devices, sealed by one of the
// owner's devices; the server keeps each person's copy (profile_keys) and gives the sealed fields only to the people the
// choices allow, as it always has. The name and username stay plain: search and invites need them.
//
// Who is sent the key: the people who share a one-to-one chat or a group with the owner and whom the owner's photo or about
// choice lets in (blocks included). Community announcement channels don't count, as they don't for My contacts. When one of
// them drops out (blocked, a choice tightened, the last shared chat left), the server says the key is stale, and the owner's
// browser makes a new one, seals the profile under it and sends it to everyone still in. Someone who drops out keeps what they
// saw, and nothing after.

// The most people one call may send the key to. The browser sends a long list in batches.
export const PROFILE_GRANT_MAX = 40;

const DEVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;
const SEALED = /^[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}$/;
const SEALED_MAX = 4_096;

function sealedOk(value: unknown): value is string {
  return typeof value === "string" && value.length <= SEALED_MAX && SEALED.test(value);
}

export interface ProfileRow {
  profile_epoch: number | null;
  profile_vault: string | null;
  about_cipher: string | null;
  photo_cipher: string | null;
  banner_cipher: string | null;
}

async function profileRow(owner: string): Promise<(ProfileRow & { about: string; photo: string | null; banner: string | null }) | undefined> {
  return one("SELECT about, photo, banner, profile_epoch, profile_vault, about_cipher, photo_cipher, banner_cipher FROM users WHERE id = ?", [owner]);
}

// The people the owner's profile key should reach now: anyone who shares a one-to-one chat or a group with them, whom the
// photo or about choice lets in. The choices, blocks and contact list are read once for all of them.
export async function profileAudience(owner: string): Promise<string[]> {
  const rules = await docPrivacy(owner);
  if (rules.photo === "nobody" && rules.about === "nobody") return [];
  const [shared, blocked, contacts] = await Promise.all([
    all<{ id: string }>(
      `SELECT DISTINCT b.user_id AS id FROM chat_members a
         JOIN chat_members b ON b.chat_id = a.chat_id
         JOIN chats c ON c.id = a.chat_id
         WHERE a.user_id = ? AND b.user_id <> ? AND c.kind IN ('direct', 'group')`,
      [owner, owner],
    ),
    all<{ id: string }>("SELECT blocked_id AS id FROM blocks WHERE user_id = ?", [owner]),
    contactListOf(owner),
  ]);
  const out = new Set(blocked.map((r) => r.id));
  const listed = new Set(contacts);
  const may = (rule: Visibility, id: string) => rule === "everyone" || (rule === "contacts" && listed.has(id));
  return shared.map((r) => r.id).filter((id) => !out.has(id) && !id.startsWith("gu_") && (may(rules.photo, id) || may(rules.about, id)));
}

export interface ProfileKeyState {
  // The current key's number, or null when the profile isn't sealed yet.
  epoch: number | null;
  // People who should hold the key and don't (or not on every device they have now).
  keyless: string[];
  // Someone holds the key who no longer may: the owner's browser makes a new one.
  stale: boolean;
}

// What the owner's browser needs to keep its profile key where it should be (lib/e2e/profile.ts, keepProfileKeys).
export async function profileKeyState(owner: string): Promise<ProfileKeyState> {
  const row = await profileRow(owner);
  if (!row || row.profile_epoch === null) return { epoch: null, keyless: [], stale: false };
  const epoch = Number(row.profile_epoch);
  const want = new Set(await profileAudience(owner));
  const held = await all<{ viewer_id: string; epoch: number; devices: string }>("SELECT viewer_id, epoch, devices FROM profile_keys WHERE owner_id = ?", [owner]);
  const stale = held.some((h) => !want.has(h.viewer_id) || Number(h.epoch) !== epoch);
  const covered = new Map<string, Set<string>>();
  for (const h of held) {
    if (Number(h.epoch) !== epoch) continue;
    try {
      covered.set(h.viewer_id, new Set(JSON.parse(h.devices) as string[]));
    } catch {
      covered.set(h.viewer_id, new Set());
    }
  }
  const ids = [...want];
  const devices = ids.length ? await all<{ id: string; user_id: string }>("SELECT id, user_id FROM e2e_devices WHERE user_id = ANY(?::text[])", [ids]) : [];
  const byUser = new Map<string, string[]>();
  for (const d of devices) byUser.set(d.user_id, [...(byUser.get(d.user_id) ?? []), d.id]);
  // Someone with no device yet has nothing to be sent to: they are sent the key once they have one.
  const keyless = ids.filter((id) => {
    const theirs = byUser.get(id) ?? [];
    if (theirs.length === 0) return false;
    const has = covered.get(id);
    return !has || theirs.some((d) => !has.has(d));
  });
  return { epoch, keyless, stale };
}

// The devices of the people named that the owner's key may go to now (anyone else named is left out), for the owner's browser
// to seal the key to.
export async function profileGrantDevices(owner: string, userIds: string[]): Promise<DeviceInfo[]> {
  const want = new Set(await profileAudience(owner));
  const ids = [...new Set(userIds)].filter((id) => typeof id === "string" && want.has(id)).slice(0, PROFILE_GRANT_MAX);
  if (ids.length === 0) return [];
  const rows = await all<{ id: string; user_id: string; curve25519: string; ed25519: string }>("SELECT id, user_id, curve25519, ed25519 FROM e2e_devices WHERE user_id = ANY(?::text[])", [ids]);
  return rows.map((r) => ({ deviceId: r.id, userId: r.user_id, curve25519: r.curve25519, ed25519: r.ed25519 }));
}

// Keeps the profile key the owner's browser sealed for some people: one envelope with entries for their devices, of which each
// person keeps only theirs. Only people the key may reach now are kept; the envelope must come from one of the owner's devices
// and be for the current key. Each person kept is sent the owner's profile again, so their browser opens it at once.
export async function grantProfileKeys(owner: string, epoch: number, raw: string, refresh: (viewer: string) => Promise<void>): Promise<{ ok: true; granted: number } | Failure> {
  const checked = await checkEnvelope(owner, raw, MAX_ENVELOPE_CHARS);
  if (!checked.ok) return failure(checked.code);
  const row = await profileRow(owner);
  if (!row || row.profile_epoch === null || Number(row.profile_epoch) !== epoch) return failure("profile.keyChanged");
  const want = new Set(await profileAudience(owner));
  const people = new Set([...checked.owners.entries()].filter(([device]) => device !== checked.envelope.sd && device in checked.envelope.c).map(([, user]) => user));
  const granted: string[] = [];
  for (const viewer of people) {
    if (viewer === owner || !want.has(viewer)) continue;
    const copy = copyOrNull(checked.envelope, checked.owners, viewer);
    if (!copy) continue;
    const devices = Object.keys((JSON.parse(copy) as Envelope).c).filter((d) => DEVICE_ID.test(d));
    await run(
      `INSERT INTO profile_keys (owner_id, viewer_id, epoch, envelope, devices, created_at) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (owner_id, viewer_id) DO UPDATE SET epoch = EXCLUDED.epoch, envelope = EXCLUDED.envelope, devices = EXCLUDED.devices, created_at = EXCLUDED.created_at`,
      [owner, viewer, epoch, copy, JSON.stringify(devices), Date.now()],
    );
    granted.push(viewer);
  }
  for (const viewer of granted) await refresh(viewer);
  return { ok: true, granted: granted.length };
}

// A profile sealed afresh by its owner's browser: the first time (a profile from before sealing, whose plain about line and
// photos it seals), or under a new key (rotate). `photo` and `banner` name the stored files the sealed references point to:
// for the first sealing, the encrypted copies the browser just uploaded in place of the plain ones; under a new key, the same
// files as before. Every sealed field is given, "" for none. Under a new key every copy of the old one goes.
export interface SealedProfileInput {
  epoch: number;
  vault: string;
  about: string;
  photo: { media: string | null; cipher: string };
  banner: { media: string | null; cipher: string };
}

const MEDIA_ID = /^[A-Za-z0-9_-]{8,64}$/;
// A sealed photo: the JPEG the browser cropped (at most 512 KB) with its 12-byte nonce and 16-byte tag.
const SEALED_PHOTO_MAX = MOTION_MAX_BYTES + 28;

// Whether a stored file can be a sealed photo of this person's: theirs, encrypted (the server can't see what it is), and small.
export async function sealedPhotoOk(owner: string, id: string): Promise<boolean> {
  if (!MEDIA_ID.test(id)) return false;
  const row = await one<{ owner_id: string; mime: string; size: number }>("SELECT owner_id, mime, size FROM media WHERE id = ?", [id]);
  return !!row && row.owner_id === owner && row.mime === "application/octet-stream" && Number(row.size) <= SEALED_PHOTO_MAX;
}

export async function sealProfile(owner: string, input: SealedProfileInput): Promise<{ ok: true; dropped: string[] } | Failure> {
  if (!input || !Number.isSafeInteger(input.epoch) || input.epoch < 1 || !sealedOk(input.vault)) return failure("e2e.badEnvelope");
  for (const v of [input.about, input.photo?.cipher, input.banner?.cipher]) if (typeof v !== "string" || (v !== "" && !sealedOk(v))) return failure("e2e.badEnvelope");
  return tx(async (): Promise<{ ok: true; dropped: string[] } | Failure> => {
    const row = await profileRow(owner);
    if (!row) return failure("session.signInAgain");
    const current = row.profile_epoch === null ? 0 : Number(row.profile_epoch);
    if (input.epoch !== current + 1) return failure("profile.keyChanged");
    const fresh = row.profile_epoch === null;
    // A new key keeps the files as they are: only their references are sealed again. The first sealing swaps the plain files for
    // the encrypted copies, and the plain ones are deleted.
    const media = (side: "photo" | "banner"): string | null | Failure => {
      const given = input[side];
      if (!given || (given.media !== null && typeof given.media !== "string")) return failure("e2e.badEnvelope");
      if ((given.media === null) !== (given.cipher === "")) return failure("e2e.badEnvelope");
      if (!fresh && given.media !== row[side]) return failure("profile.keyChanged");
      return given.media;
    };
    const photo = media("photo");
    const banner = media("banner");
    if (typeof photo === "object" && photo !== null) return photo;
    if (typeof banner === "object" && banner !== null) return banner;
    // The first sealing's files are the encrypted copies, never the plain ones they replace.
    if (fresh) {
      for (const id of [photo, banner]) if (id !== null && !(await sealedPhotoOk(owner, id))) return failure("media.photoUnusable");
    }
    await run(
      `UPDATE users SET about = '', profile_epoch = ?, profile_vault = ?, about_cipher = ?, photo = ?, photo_cipher = ?, photo_motion = FALSE, banner = ?, banner_cipher = ? WHERE id = ?`,
      [input.epoch, input.vault, input.about || null, photo, input.photo.cipher || null, banner, input.banner.cipher || null, owner],
    );
    await run("DELETE FROM profile_keys WHERE owner_id = ?", [owner]);
    const dropped = fresh ? [row.photo, row.banner].filter((id): id is string => !!id && id !== photo && id !== banner) : [];
    return { ok: true, dropped };
  });
}

// Deletes the plain files a first sealing replaced, once nothing else shows them.
export async function dropReplaced(ids: string[]): Promise<void> {
  for (const id of ids) {
    const used = await one("SELECT 1 FROM users WHERE photo = ? OR banner = ? UNION ALL SELECT 1 FROM chats WHERE photo = ? LIMIT 1", [id, id, id]);
    if (!used) await removeMedia(id);
  }
}

// Tells the owner's open tabs that their profile key may need sending or replacing (someone was blocked, a choice changed).
// Live only: the browser also checks when it opens and every so often.
export function profileKeysChanged(owner: string): void {
  emit(owner, { type: "ops", ops: [{ type: "profileKeys" } satisfies Op] });
}

export function validEpoch(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}
