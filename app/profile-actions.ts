"use server";

// The calls a browser makes to keep its person's sealed profile (lib/e2e/profile.ts): what the server knows of who holds the
// profile key, the devices to seal it to, the sealed copies for them, and the profile sealed afresh. Each one checks who is
// asking; the rules are in lib/server/profile-keys.ts. Refusals are codes (lib/i18n/errors.ts) the screens show in the
// person's language.

import { currentUserId, usersFor } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { send } from "@/lib/server/engine";
import { dropReplaced, grantProfileKeys, profileGrantDevices, profileKeyState as keyStateOf, sealProfile, validEpoch, type ProfileKeyState, type SealedProfileInput } from "@/lib/server/profile-keys";
import type { DeviceInfo } from "@/lib/server/e2e";
import { failure, type Failure } from "@/lib/i18n/errors";

type Result<T = object> = ({ ok: true } & T) | Failure;

async function signedIn(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// This person's profile, as each viewer named should now see it, sent to that viewer's open tabs.
async function refreshFor(owner: string, viewer: string): Promise<void> {
  const users = await usersFor(viewer, [owner]);
  if (users.length) await send(viewer, [{ type: "upsertUsers", users }]);
}

export async function profileKeyState(): Promise<Result<ProfileKeyState>> {
  const owner = await signedIn();
  if (!owner) return failure("session.signInAgain");
  return { ok: true, ...(await keyStateOf(owner)) };
}

export async function profileGrantTargets(userIds: string[]): Promise<Result<{ devices: DeviceInfo[] }>> {
  const owner = await signedIn();
  if (!owner) return failure("session.signInAgain");
  if (!Array.isArray(userIds) || userIds.length > 200 || userIds.some((id) => typeof id !== "string")) return failure("e2e.badKeys");
  return { ok: true, devices: await profileGrantDevices(owner, userIds) };
}

export async function grantProfileKey(epoch: number, envelope: string): Promise<Result<{ granted: number }>> {
  const owner = await signedIn();
  if (!owner) return failure("session.signInAgain");
  if (!validEpoch(epoch) || typeof envelope !== "string") return failure("e2e.badKeys");
  return grantProfileKeys(owner, epoch, envelope, (viewer) => refreshFor(owner, viewer));
}

// The profile sealed afresh: the first time, or under a new key. The person's own tabs get it at once; everyone else gets it as
// their copy of the new key reaches them (grantProfileKey), so nobody is shown a profile they can't open yet.
export async function sealMyProfile(input: SealedProfileInput): Promise<Result> {
  const owner = await signedIn();
  if (!owner) return failure("session.signInAgain");
  if (!input || typeof input !== "object") return failure("e2e.badEnvelope");
  const out = await sealProfile(owner, input);
  if (!out.ok) return out;
  await dropReplaced(out.dropped);
  await refreshFor(owner, owner);
  return { ok: true };
}
