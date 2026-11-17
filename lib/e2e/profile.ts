// Sealed profiles, the browser side (lib/server/profile-keys.ts is the server's). A person's about line, and the references to
// their photo and banner (lib/e2e/photo-ref.ts: the stored file and its key, the file itself encrypted before upload), are sealed
// under their profile key, K_P, which the server never holds. Their name and username stay plain, for search and invites.
//
// - The owner's own devices: K_P is sealed under the account's vault key (lib/import/vault.ts), which every device of the
//   account is sent, so a device that signs in later reads its own profile once one of the others has been online.
// - Everyone else: the owner's browser seals K_P to each person the server says should have it (keepProfileKeys), in an
//   envelope to their devices, as a message is sealed. The server gives each person the sealed fields their privacy choices
//   allow, and their copy of the key.
// - When someone has to lose it (blocked, a choice tightened, no chat shared any more), the server says so (stale), and the
//   owner's browser makes a new K_P, seals the profile again under it and sends it to everyone still in. The files aren't
//   uploaded again: only their references are sealed again, and the server refuses the files to anyone the choices leave out.
//
// Each sealed value names whose and which field it is, so the server can't show one person's about line as another's.
import { grantProfileKey, profileGrantTargets, profileKeyState, sealMyProfile } from "@/app/profile-actions";
// The vault (lib/import/vault.ts) holds the account's key for the owner's own devices. It loads when the owner's own profile
// key is first needed, so every page doesn't carry the imported chats' sync with it.
const accountKey = async (create: boolean): Promise<string | null> => (await import("../import/vault")).accountKey(create);
import { E2EError, openEnvelope, plainFor, rememberPlain, sealToDevices } from "./client";
import { ENVELOPE_VERSION, type Payload } from "./envelope";
import { encryptFile, rememberMediaKey } from "./media";
import { openPhotoRef, sealPhotoRef } from "./photo-ref";
import { newKey, openWith, sealWith } from "./secret";
import type { Id, User } from "../types";
import { MOTION_MIME, photoFileId } from "@/lib/photo-path";

const ABOUT_MAX = 140;
// The most people one grant seals to (lib/server/profile-keys.ts, PROFILE_GRANT_MAX).
const GRANT_BATCH = 40;

const keyId = (userId: Id, epoch: number) => `profile:${userId}:${epoch}`;
const bindKey = (userId: Id) => `profile:${userId}`;

interface KeyHeld {
  v: 1;
  of: string;
  epoch: number;
  key: string;
}

interface AboutSealed {
  v: 1;
  of: string;
  text: string;
}

function readKey(value: unknown, userId: Id, epoch: number): string | null {
  const k = value as Partial<KeyHeld> | null;
  return k && k.v === 1 && k.of === bindKey(userId) && k.epoch === epoch && typeof k.key === "string" ? k.key : null;
}

async function keepKey(userId: Id, epoch: number, key: string): Promise<void> {
  await rememberPlain(keyId(userId, epoch), { v: ENVELOPE_VERSION, body: "", meta: { v: 1, of: bindKey(userId), epoch, key } });
}

// A person's profile key, for the key their sealed profile names: kept here, or opened from the copy the server gave this
// viewer (the owner's own: from the vault). Null when this browser can't have it yet.
export async function profileKeyOf(u: Pick<User, "id" | "sealed">, me: Id): Promise<string | null> {
  const s = u.sealed;
  if (!s) return null;
  const kept = await plainFor(keyId(u.id, s.epoch));
  const held = kept ? readKey(kept.meta, u.id, s.epoch) : null;
  if (held) return held;
  if (u.id === me) {
    if (!s.vault) return null;
    const vault = await accountKey(false);
    if (!vault) return null;
    const key = readKey(await openWith(vault, s.vault), me, s.epoch);
    if (key) await keepKey(me, s.epoch, key);
    return key;
  }
  if (!s.key) return null;
  // Opened once (an Olm message is used up as it is read) and kept under the key's id.
  const payload = await openEnvelope(keyId(u.id, s.epoch), u.id, s.key);
  return payload ? readKey(payload.meta, u.id, s.epoch) : null;
}

async function openAbout(key: string, userId: Id, cipher: string): Promise<string> {
  const value = await openWith<AboutSealed>(key, cipher);
  return value && value.v === 1 && value.of === `about:${userId}` && typeof value.text === "string" ? value.text.slice(0, ABOUT_MAX) : "";
}

// A person as this browser shows them: a sealed profile's about line, photo and banner opened with their key. Without the key
// they show as someone who shares none (initials, no about line) until it comes. A plain profile is returned as it is.
export async function openUser(u: User, me: Id): Promise<User> {
  const s = u.sealed;
  if (!s) return u;
  const key = await profileKeyOf(u, me).catch(() => null);
  if (!key) return { ...u, about: "", photo: "", banner: "" };
  const about = s.about ? await openAbout(key, u.id, s.about) : "";
  const photo = s.photo ? await openPhotoRef(key, `photo:${u.id}`, s.photo) : null;
  const banner = s.banner ? await openPhotoRef(key, `banner:${u.id}`, s.banner) : null;
  return { ...u, about, photo: photo ?? "", banner: banner ?? "" };
}

// Many people, one after another (they share the store, and most are opened from what is kept here).
export async function openUsers(users: User[], me: Id): Promise<User[]> {
  const out: User[] = [];
  for (const u of users) out.push(u.sealed ? await openUser(u, me) : u);
  return out;
}

export async function openUserMap(users: Record<Id, User>, me: Id): Promise<Record<Id, User>> {
  const out: Record<Id, User> = {};
  for (const u of await openUsers(Object.values(users), me)) out[u.id] = u;
  return out;
}

// ----- The owner's own changes -----

// The about line sealed for this person's profile ("" for none), or null when this device can't hold the key yet.
export async function sealMyAbout(me: User, text: string): Promise<string | null> {
  const key = await profileKeyOf(me, me.id);
  if (!key) return null;
  const clean = text.trim().slice(0, ABOUT_MAX);
  return clean ? sealWith(key, { v: 1, of: `about:${me.id}`, text: clean } satisfies AboutSealed) : "";
}

// A new photo's or banner's file and reference, sealed for this person's profile (both "" to remove it). The photo is normally
// uploaded encrypted (components/parley/profile-photo.tsx). One chosen while the profile was still plain goes up plain, so its
// encrypted copy is made here, the way a plain profile's photos are sealed when it is. Null when this device can't hold the key.
export async function sealMyPhoto(me: User, field: "photo" | "banner", src: string): Promise<{ src: string; cipher: string } | null> {
  const key = await profileKeyOf(me, me.id);
  if (!key) return null;
  if (!src) return { src: "", cipher: "" };
  const of = `${field}:${me.id}`;
  const direct = await sealPhotoRef(key, of, src);
  if (direct) return { src, cipher: direct };
  const copy = await sealedCopyOf(src);
  if (!copy) return null;
  const cipher = await sealPhotoRef(key, of, copy);
  return cipher ? { src: copy, cipher } : null;
}

// A change of this person's own, as it reaches their other tabs sealed: the about line, or the photo's or banner's path. Null
// when this device can't open it.
export async function openMyAbout(me: User, cipher: string): Promise<string | null> {
  if (!cipher) return "";
  const key = await profileKeyOf(me, me.id);
  return key ? openAbout(key, me.id, cipher) : null;
}

export async function openMyPhoto(me: User, field: "photo" | "banner", cipher: string): Promise<string | null> {
  if (!cipher) return "";
  const key = await profileKeyOf(me, me.id);
  return key ? openPhotoRef(key, `${field}:${me.id}`, cipher) : null;
}

// ----- Keeping the key where it should be -----

// A plain photo of this person's, encrypted and uploaded again as a sealed one: for a profile from before sealing. Its path, or
// null when it couldn't be read or sent.
async function sealedCopyOf(src: string): Promise<string | null> {
  const from = photoFileId(src);
  if (!from) return null;
  const res = await fetch(`/media/${from}`, { credentials: "same-origin", cache: "no-store" });
  if (!res.ok) return null;
  const blob = await res.blob();
  const sealed = await encryptFile(blob);
  const id = crypto.randomUUID();
  const type = blob.type.split(";")[0];
  const mime = type.startsWith("image/") || (MOTION_MIME as readonly string[]).includes(type) ? type : "image/jpeg";
  await rememberMediaKey(id, { key: sealed.key, mime });
  const put = await fetch(`/media/${id}`, { method: "PUT", body: sealed.data, headers: { "Content-Type": "application/octet-stream" }, credentials: "same-origin" });
  return put.ok ? `/media/${id}` : null;
}

// Seals the whole profile under `key` at `epoch`: the about line and the photos' references. `upload` makes encrypted copies of
// plain photos (the first sealing); otherwise the photos are already sealed files, and keep their files.
async function sealWhole(me: User, epoch: number, key: string, upload: boolean): Promise<boolean> {
  const vault = await accountKey(true);
  if (!vault) return false;
  const side = async (field: "photo" | "banner", src: string): Promise<{ media: string | null; cipher: string } | null> => {
    if (!src) return { media: null, cipher: "" };
    const path = upload ? await sealedCopyOf(src) : src;
    if (!path) return null;
    const cipher = await sealPhotoRef(key, `${field}:${me.id}`, path);
    return cipher ? { media: photoFileId(path)!, cipher } : null;
  };
  const photo = await side("photo", me.photo);
  const banner = await side("banner", me.banner);
  if (!photo || !banner) return false;
  const about = me.about.trim() ? await sealWith(key, { v: 1, of: `about:${me.id}`, text: me.about.trim().slice(0, ABOUT_MAX) } satisfies AboutSealed) : "";
  // Kept before the server hears of it, so the profile it sends back opens here at once.
  await keepKey(me.id, epoch, key);
  const res = await sealMyProfile({ epoch, vault: await sealWith(vault, { v: 1, of: bindKey(me.id), epoch, key } satisfies KeyHeld), about, photo, banner });
  return res.ok;
}

// Sends the key to the people the server named, a batch at a time: their devices, as the server lists them, in one envelope.
async function grant(me: User, epoch: number, key: string, people: Id[]): Promise<void> {
  const payload: Payload = { v: ENVELOPE_VERSION, body: "", meta: { v: 1, of: bindKey(me.id), epoch, key } };
  for (let i = 0; i < people.length; i += GRANT_BATCH) {
    const targets = await profileGrantTargets(people.slice(i, i + GRANT_BATCH));
    if (!targets.ok || targets.devices.length === 0) continue;
    let envelope: string;
    try {
      envelope = await sealToDevices(payload, targets.devices);
    } catch (err) {
      // A device that can't be sealed to now (no keys left to start a session with) is tried again on the next run; the
      // rest of the list still goes.
      if (err instanceof E2EError) continue;
      throw err;
    }
    const res = await grantProfileKey(epoch, envelope);
    if (!res.ok) return;
  }
}

// One run: a profile from before sealing is sealed; a key someone holds who no longer may is replaced; and everyone who should
// hold it and doesn't is sent it. `me` is this person as this browser shows them (opened).
async function keepOnce(me: User): Promise<void> {
  let state = await profileKeyState();
  if (!state.ok) return;
  if (state.epoch === null) {
    if (!(await sealWhole(me, 1, newKey(), true))) return;
    state = await profileKeyState();
    if (!state.ok || state.epoch === null) return;
  } else if (state.stale) {
    // Only a browser that can read the profile can seal it again; one that can't leaves it for another device.
    if (!me.sealed || me.sealed.epoch !== state.epoch || !(await profileKeyOf(me, me.id))) return;
    if (!(await sealWhole(me, state.epoch + 1, newKey(), false))) return;
    state = await profileKeyState();
    if (!state.ok || state.epoch === null) return;
  }
  if (state.keyless.length === 0) return;
  const epoch = state.epoch;
  // The key just made is kept here (sealWhole); otherwise it is opened from the profile this browser shows.
  const kept = await plainFor(keyId(me.id, epoch));
  const key = (kept ? readKey(kept.meta, me.id, epoch) : null) ?? (me.sealed?.epoch === epoch ? await profileKeyOf(me, me.id) : null);
  if (key) await grant(me, epoch, key, state.keyless);
}

let running: Promise<void> | null = null;
let again = false;

// Keeps this person's profile key where it should be: run when the app opens, every so often, and when the server says the key
// may need sending or replacing (components/parley/profile-keys.tsx). One run at a time; a call during a run starts one more
// after it, with the person as they are then.
export function keepProfileKeys(current: () => User): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  // One tab at a time too, so two tabs opening together don't both seal the profile for the first time.
  const once = () => (typeof navigator !== "undefined" && navigator.locks ? navigator.locks.request("parley-profile", () => keepOnce(current())) : keepOnce(current()));
  running = (async () => {
    do {
      again = false;
      try {
        await once();
      } catch (err) {
        if (!(err instanceof TypeError)) console.error("[profile] the profile key could not be kept:", err);
      }
    } while (again);
  })().finally(() => {
    running = null;
  });
  return running;
}
