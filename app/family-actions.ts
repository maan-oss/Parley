"use server";

// The calls the Family screen makes (components/parley/family.tsx). Each one checks who is asking; the rules for linking,
// changing and ending supervision are in lib/server/family.ts. Refusals are codes (lib/i18n/errors.ts) that the screen shows
// in the person's language.

import { cookies } from "next/headers";
import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import {
  askToEnd,
  asksFor,
  cancelCode,
  checkCode,
  confirmLink,
  decideAsk,
  endByParent,
  joinWithCode,
  keepLink,
  setRules,
  setZone,
  startCode,
  withdrawJoin,
} from "@/lib/server/family";
import { failure, type Failure } from "@/lib/i18n/errors";
import { TZ_COOKIE } from "@/lib/i18n/format";
import type { FamilyAsk, FamilyPerson } from "@/lib/family";

type Result<T = object> = ({ ok: true } & T) | Failure;

async function signedIn(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

const isId = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 100;

// ----- The parent's side -----

// A one-time code (and its QR) for a teen to enter. Any earlier code stops working.
export async function familyCode(): Promise<Result<{ code: string; expiresAt: number }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return startCode(me);
}

// Closing the code sheet without a teen using it.
export async function cancelFamilyCode(): Promise<void> {
  const me = await signedIn();
  if (me) await cancelCode(me);
}

// Yes, this is my teen; or no, it isn't.
export async function confirmFamily(teenId: string, yes: boolean): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (!isId(teenId)) return failure("family.gone");
  return confirmLink(me, teenId, yes === true);
}

export async function setFamilyRules(teenId: string, rules: unknown): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (!isId(teenId)) return failure("family.gone");
  return setRules(me, teenId, rules);
}

// Ends supervision at once (also how a parent agrees to their teen's request to end it).
export async function endFamily(teenId: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (!isId(teenId)) return failure("family.gone");
  return endByParent(me, teenId);
}

// What waits for the parent's yes or no.
export async function familyAsks(teenId: string): Promise<Result<{ asks: FamilyAsk[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (!isId(teenId)) return failure("family.gone");
  return asksFor(me, teenId);
}

export async function decideFamilyAsk(askId: string, yes: boolean): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return decideAsk(me, askId, yes === true);
}

// ----- The teen's side -----

// Whose code this is, for the teen to see before saying yes.
export async function checkFamilyCode(code: string): Promise<Result<{ parent: FamilyPerson }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return checkCode(me, typeof code === "string" ? code.replace(/\D/g, "") : "");
}

// The teen says yes. The link then waits for the parent to confirm.
export async function joinFamily(code: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  const zone = (await cookies()).get(TZ_COOKIE)?.value;
  return joinWithCode(me, typeof code === "string" ? code.replace(/\D/g, "") : "", zone ? decodeURIComponent(zone) : null);
}

// Takes back a join the parent hasn't confirmed yet.
export async function withdrawFamilyJoin(): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return withdrawJoin(me);
}

export async function askToEndFamily(): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return askToEnd(me);
}

export async function keepFamily(): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return keepLink(me);
}

// The teen's browser says which time zone its clock is in, for quiet hours.
export async function familyClock(zone: string): Promise<void> {
  const me = await signedIn();
  if (me) await setZone(me, zone);
}
