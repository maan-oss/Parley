"use server";

// The calls Business tools make (components/parley/business-tools.tsx and business-view.tsx). Each one checks who is
// asking; the rules are in lib/business.ts and the storage in lib/server/business.ts. After a change to the profile or the
// catalogue, everyone who has the business on screen gets its card again (engine.ts, profileChanged), so a customer's
// greeting, away note and Business mark follow at once. Errors are codes (lib/i18n/errors.ts).

import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { tx } from "@/lib/server/pg";
import { profileChanged } from "@/lib/server/engine";
import { catalogueFor, itemsOf, profileOf, removeItem, saveItem, saveProfile, setBusinessOn, type ItemInput, type Result } from "@/lib/server/business";
import { failure } from "@/lib/i18n/errors";
import type { BusinessPatch, BusinessProfile, CatalogueItem } from "@/lib/business";

async function signedIn(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// The business's own profile, with the notes it has turned off, and its catalogue. A profile of null: never turned on.
export async function myBusiness(): Promise<Result<{ profile: BusinessProfile | null; items: CatalogueItem[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return { ok: true, profile: await profileOf(me), items: await itemsOf(me) };
}

// Settings → Business tools → Business account.
export async function setBusinessAccount(on: boolean): Promise<Result<{ profile: BusinessProfile }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return tx(async () => {
    const profile = await setBusinessOn(me, on === true);
    await profileChanged(me);
    return { ok: true as const, profile };
  });
}

export async function saveBusinessProfile(patch: BusinessPatch): Promise<Result<{ profile: BusinessProfile }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return tx(async () => {
    const res = await saveProfile(me, patch);
    if (res.ok) await profileChanged(me);
    return res;
  });
}

// Someone's catalogue, opened from their business profile.
export async function businessCatalogue(ownerId: string): Promise<Result<{ items: CatalogueItem[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return catalogueFor(me, String(ownerId));
}

export async function saveCatalogueItem(input: ItemInput): Promise<Result<{ item: CatalogueItem }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return tx(async () => {
    const res = await saveItem(me, input);
    // A new item changes the count on the business's card.
    if (res.ok && input?.id === undefined) await profileChanged(me);
    return res;
  });
}

export async function removeCatalogueItem(id: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return tx(async () => {
    const res = await removeItem(me, String(id));
    if (res.ok) await profileChanged(me);
    return res;
  });
}
