"use server";

import { notePhotoView, photoViewCount } from "@/lib/server/photo-views";
import { PASSWORD_MIN, passwordProblem } from "@/lib/password-rule";
import { THEME_COOKIE, parseTheme } from "@/lib/theme";
import { reservedName } from "@/lib/reserved-names";
import { randomBytes, randomInt } from "node:crypto";
import { cookies, headers } from "next/headers";
import { all, one, run, tx } from "@/lib/server/pg";
import { STRIP_MAX, stripOpenedBy } from "@/lib/server/envelopes";
import { archivedPage, purgeArchive } from "@/lib/server/archive";
import { TIMER_MS } from "@/lib/server/retention";
import { askForFile as askFile, holdFiles as holdAll, wantedFor } from "@/lib/server/file-supply";
import { photoPath } from "@/lib/photo-path";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  cookieOptions,
  cookieSecure,
  createSession,
  currentSession,
  currentUserId,
  deviceLabel,
  listDevices,
  renameDevice,
  revokeDevice,
  revokeOtherDevices,
  searchDirectory,
  userRow,
  userRowByHandle,
  usersByPhones,
  bindSimToSession,
  freeNumber,
  simOfSession,
  noteSim,
  retieSim,
  untieSims,
  profileFor as profileForAccount,
} from "@/lib/server/accounts";
import { forgetDoc, readDoc, writeDoc } from "@/lib/server/docs";
import { CHANNELS, acceptMatch, knock as knockFrom, listen as listenFor, rechannel as rechannelFor, report as reportFrom, stopListening } from "@/lib/server/bump";
import { finishChunked, removeMedia, startChunked } from "@/lib/server/uploads";
import { accountLanguage, rememberLanguage } from "@/lib/server/language";
import { checkBot, turnstileSiteKey } from "@/lib/server/turnstile";
import { HISTORY_PAGE, projectState } from "@/lib/server/projection";
import { attemptAllowed, clearAttempts, clientAddress, countedAs, hashPassword, limitAddress, limitFromEnv, needsRehash, networkOf, newRecoveryCode, newTotpSecret, normaliseCode, recordAttempt, sha256, takeAttempt, takeTurn, totpStep, totpUri, verifyNobody, verifyPassword } from "@/lib/server/security";
import { markOf, openAtRest, phoneColumns, phoneOf, sealAtRest, totpBind } from "@/lib/server/at-rest";
import {
  commitOp,
  createCommunity,
  createDirect,
  createGroup,
  communityInfo,
  editCommunity,
  addGroupToCommunity,
  removeGroupFromCommunity,
  addableGroups,
  listCommunities,
  setCommunityMembership,
  contactsOf,
  joinRequestsFor,
  decideJoin,
  callableUser as callableUserEngine,
  isBlocked,
  leaveChat,
  send,
  inviteLinkFor,
  joinByInvite,
  openViewOnce,
  askViewOnce,
  resentViewOnce,
  HANDLE,
  NEW_HANDLE,
  changeHandle,
  nextHandleChange,
  addMembers,
  broadcastCandidates,
  inviteTargets,
  grantGroupKey as grantGroupKeyEngine,
  decideScreen,
  shareRecentHistory,
  type Refused,
} from "@/lib/server/engine";
import {
  addToCall as addToCallServer,
  callLinkPreview,
  callLinkPreviewForGuest,
  guestLeaving,
  screenReason as screenReasonServer,
  linkForGuest,
  createCallLink as createLink,
  joinCallLink as joinLinkRoom,
  answerJoinRequest as answerRequestServer,
  cancelJoinRequest as cancelRequestServer,
  setLinkApproval as setApprovalServer,
  admitAll as admitAllServer,
  lockCallRoom as lockRoomServer,
  removeFromCall as removeFromCallServer,
  openCallLink as openLink,
  revokeCallLink as revokeLink,
  type CallLinkPreview,
  endCall,
  joinGroupCall as joinGroup,
  leaveGroupCall as leaveGroup,
  mediaConnect,
  mediaRestartIce,
  mediaConsume,
  mediaLayer,
  mediaProduce,
  mediaRoom,
  mediaTransport,
  moveCall,
  relaySignal,
  respondCall,
  setGroupState,
  ringGroupMember,
  screenShareRisk,
  groupKey as relayGroupKey,
  groupSignal as relayGroupSignal,
  startCall,
  startGroupCall as startGroup,
  type GroupJoin,
  type GroupStart,
} from "@/lib/server/calls";
import { cancelLink, claimLink, decideLink, linked, pollLink, startLink, withdrawLink, type LinkCode } from "@/lib/server/device-link";
import { deleteSubscription, hasSubscription, saveSubscription, sendTestPush, vapidPublicKey, type PushSubscriptionInput } from "@/lib/server/push";
import { MAX_ACCOUNTS, activateHeld, addRefusal, adoptSession, deviceAccounts, mayJoin, removeAllHeld, removeHeld, settleActive, type DeviceAccount } from "@/lib/server/wallet";
import { saveNativeToken } from "@/lib/server/native-push";
import { MAX_SCOPE_DEVICES, grantStatusKey as grantStatusKeyEngine, mayPostTo, statusContactsFor } from "@/lib/server/statuses";
import { parseCircle, scopeOf } from "@/lib/server/status-audience";
import { previewForSend } from "@/lib/server/link-preview";
import { changePin, checkPin, lockChat as lockChatEngine, lockState, removeChatLock, unlockChat as unlockChatEngine, type PinResult as PinOutcome } from "@/lib/server/chat-lock";
import { emptyState, defaultSettings } from "@/lib/defaults";
import { lookupAllowed, mapTiles, placeAt, placeCard, searchDestinations, searchPlaces, searchVenues, type MapTiles, type Place, type PlaceCard, type Venue } from "@/lib/server/geo";
import { forgetMeet } from "@/lib/server/meet-profile";
import { answerRequest, cancelRequest, hideSuggestion, incomingCount, requestsFor, sendRequest, suggestionsFor, type Scope } from "@/lib/server/meet";
import { translateFor, translationOffered, type Translated } from "@/lib/server/translate";
import { requestLanguage } from "@/lib/server/language";
import { roundCoord, type PersonCard } from "@/lib/meet";
import { failure, type Failure } from "@/lib/i18n/errors";
import { isLang, parseLang } from "@/lib/i18n/languages";
import { ageGate } from "@/lib/age";
import { t } from "@/lib/i18n";
import type { Op } from "@/lib/ops";
import { addKeys, audienceDevicesOf, claimKeys, devicesOf, groupDevicesOf, kemKeysOf, registerDevice, rotateKem, unclaimedFor, type DeviceInfo, type DeviceRegistration, type KemKey, type KeyClaim, type PublicKeyInput } from "@/lib/server/e2e";
import { ackBatch, batchesFor, earlierSourceOf, relayBatch, requestEarlier } from "@/lib/server/history";
import { ackShare, sharesFor, type ShareForDevice } from "@/lib/server/member-share";
import { ackKeys, hydrateMessages, pendingKeys, sendTargets, shareSession } from "@/lib/server/sender-keys";
import type { EnvelopeEntry } from "@/lib/e2e/envelope";
import { fetchResendFor, relayResend, requestResend } from "@/lib/server/resend";
import { cancelScheduled, extendSeries, scheduleSend, scheduleSeries, scheduledFor, sendScheduledNow, seriesOf, stopSeries, type Scheduled, type Series } from "@/lib/server/scheduled";
import { cancelScheduledStatus, rescheduleStatus, scheduleStatus, scheduledStatusesOf, shareScheduledNow, type ScheduledStatus } from "@/lib/server/scheduled-statuses";
import { dropSessions } from "@/lib/server/bus";
import { createGuest, deleteGuest, guestName, isGuestId } from "@/lib/server/guests";
import { purgeVault } from "@/lib/server/vault";
import { purgeBackups } from "@/lib/server/cloud-backup";
import { closeBillingFor } from "@/lib/server/billing";
import { MAX_PASSKEYS, beginRegistration, beginSignIn, finishRegistration, finishSignIn, passkeysOf, removePasskey, type PasskeyInfo } from "@/lib/server/passkeys";
import type { AuthenticationResponseJSON, PublicKeyCredentialCreationOptionsJSON, PublicKeyCredentialRequestOptionsJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import type { GroupKeyRow, SealedSignal } from "@/lib/protocol";
import { iceServersFor } from "@/lib/server/ice";
import type { CallMedia, LinkPreview, Message, State, Status, User } from "@/lib/types";
import { allow, allowChange } from "@/lib/server/limits";
import { matchForms, readingCountries, storedFromTyped } from "@/lib/server/phone";
import { keepRegistration } from "@/lib/server/closed-accounts";
import { identityFromProof, looksLikeProof, phoneFromProof, phoneProofConfig, phoneProofProject, type PhoneProofConfig } from "@/lib/server/phone-proof";
import { alertSecurityChange } from "@/lib/server/sign-in-alert";
import { isIndianMobile, needsAppLink, sessionKindOf, simNeeded, validSimId } from "@/lib/session-policy";
import { contactCodeFor, contactLinkCard, contactLinkFor, shortLinkFor, openByContactLink, openGuestChat, type ContactLinkCard } from "@/lib/server/contact-links";

// A refusal has English text in `error`, and a `code` (with `vars`) when the errors namespace has words for it,
// so a converted screen can show it in the person's language (lib/i18n/errors.ts).
export type Result<T = object> = ({ ok: true } & T) | Failure;

// Signs this browser in. The account joins the others signed in here (lib/server/wallet.ts) and becomes the active one; an
// account that is signed in here already becomes active with the session it has. A guest's session stands alone.
// The Android app says which SIM it is signed in with (`sim`), and its session stays tied to it (lib/session-policy.ts).
async function startSession(userId: string, sim: string | null = null) {
  if (!isGuestId(userId) && (await activateHeld(userId))) return;
  const reqHeaders = await headers();
  const ua = reqHeaders.get("user-agent") ?? "";
  const device = deviceLabel(ua);
  const token = await createSession(userId, device, sessionKindOf(ua), sim, clientAddress(reqHeaders));
  if (isGuestId(userId)) (await cookies()).set(SESSION_COOKIE, token, cookieOptions(await cookieSecure(), SESSION_DAYS * 86_400));
  else await adoptSession(token, userId);
}

// The signed-in person, for everything a Parley account does. A guest (someone in a call through a link, without an
// account: lib/server/guests.ts) is refused here, so guests can only use the actions that call requireCaller instead.
async function requireUser(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// The Android app's SIM check (components/parley/sim-gate.tsx). `app` says whether this session is the app's; `required` is
// whether the account's number is an Indian mobile, which is tied to a SIM (lib/session-policy.ts); `sim` is the SIM this
// session is tied to, if one was reported.
export async function simBinding(): Promise<Result<{ app: boolean; required: boolean; sim: string | null; phone: string }>> {
  const session = await currentSession();
  const row = session ? await simOfSession(session.sessionId) : undefined;
  if (!row) return failure("session.signInAgain");
  return { ok: true, app: row.kind === "app", required: isIndianMobile(row.phone), sim: row.sim, phone: row.kind === "app" ? (row.phone ?? "") : "" };
}

// Ties the app's session to the SIM the phone reports. Once a session has a SIM, it keeps it: a different SIM needs a new
// sign-in. Returns the SIM the session is tied to now.
export async function bindSim(sim: string): Promise<Result<{ sim: string | null }>> {
  const session = await currentSession();
  const row = session ? await simOfSession(session.sessionId) : undefined;
  if (!session || !row || row.kind !== "app" || !validSimId(sim)) return failure("session.signInAgain");
  await bindSimToSession(session.sessionId, sim);
  const bound = await simOfSession(session.sessionId);
  return { ok: true, sim: bound?.sim ?? null };
}

// What the app found when it looked for the SIM it is tied to (SimCheck.kt): there, or not. Only a yes or no comes here.
export async function simFound(there: boolean): Promise<Result> {
  const session = await currentSession();
  const row = session ? await simOfSession(session.sessionId) : undefined;
  if (!session || !row || row.kind !== "app" || typeof there !== "boolean") return failure("session.signInAgain");
  await noteSim(session.sessionId, there);
  return { ok: true };
}

// The number moved to another SIM: the password says it is the same person.
export async function changeSim(sim: string, password: string): Promise<Result<{ sim: string }>> {
  const session = await currentSession();
  const row = session ? await simOfSession(session.sessionId) : undefined;
  if (!session || !row || row.kind !== "app" || !validSimId(sim) || typeof password !== "string" || password.length > PASSWORD_MOST) return failure("session.signInAgain");
  if (!allow("number", session.userId)) return failure("auth.tooManyAttempts", { count: 60 });
  const me = await userRow(session.userId);
  if (!me || !(await verifyPassword(password, me.password_hash))) return failure("settings.passwordIncorrect");
  await retieSim(session.sessionId, sim);
  return { ok: true, sim };
}

// India's rule for new accounts (lib/session-policy.ts simNeeded), unless this server's owner has turned it off.
const simRuleOff = () => process.env.SIM_BINDING?.trim() === "off";

// The signed-in person or a guest: for what a call link's call needs (joining it, its media and keys, and the state the
// call screen reads). Everything else uses requireUser.
async function requireCaller(): Promise<string | null> {
  return currentUserId();
}


// ----- Accounts -----

// Longer than any password is let be: nothing that long is worth the work of checking.
const PASSWORD_MOST = 1024;

// Uses one authenticator code. It must belong to the current 30-second step (or one either side) and be later than the
// last step used, so a code works once. The check and the record are one write, so two tries at once can't both succeed.
async function spendTotp(userId: string, secret: string | null, code: string): Promise<boolean> {
  const step = totpStep(secret ?? "", typeof code === "string" ? code : "");
  if (step === null) return false;
  const out = await run("UPDATE users SET totp_last_step = ? WHERE id = ? AND (totp_last_step IS NULL OR totp_last_step < ?)", [step, userId, step]);
  return Number(out.changes) > 0;
}

// Sign-in attempts are limited per username for this long (lib/server/security.ts).
const ATTEMPT_WINDOW_MINUTES = 15;

// Actions that check a password or a code again (changing it, turning off two-step, deleting the account) are limited
// per person, so a session in someone else's hands can't guess at them without end.
function checkAgainAllowed(userId: string): boolean {
  return takeTurn(`recheck:${userId}`, 10, ATTEMPT_WINDOW_MINUTES * 60_000);
}

// Checks a sign-in limit and counts this try against it, as one write, so a burst of tries can't all get past it together.
function countAttempt(key: string): Promise<boolean> {
  return tx(async () => {
    if (!(await attemptAllowed(key))) return false;
    await recordAttempt(key);
    return true;
  });
}

// Sign-up limits, kept in the shared attempts table so every server counts together. Each is the most tries in an hour,
// from one address, and from one network (an IPv4 /24). People on one connection share an address, so these sit above
// what a household or a phone network needs. The bot check is the main defence; these stop one source opening accounts
// in bulk. The PARLEY_LIMIT_* settings change them.
const HOUR = 60 * 60_000;
const SIGNUP_PER_ADDRESS = () => limitFromEnv("PARLEY_LIMIT_SIGNUP_PER_ADDRESS_HOUR", 6);
const SIGNUP_PER_ADDRESS_DAY = () => limitFromEnv("PARLEY_LIMIT_SIGNUP_PER_ADDRESS_DAY", 12);
const SIGNUP_PER_NETWORK = () => limitFromEnv("PARLEY_LIMIT_SIGNUP_PER_NETWORK_HOUR", 40);
// New accounts across the whole service in an hour: far above a busy launch day, low enough that accounts made in bulk from
// many addresses at once can't fill the server's disk or queues before anyone notices.
const SIGNUP_ALL = () => limitFromEnv("PARLEY_LIMIT_SIGNUP_ALL_HOUR", 1500);
// Sign-in tries from one network, across every username, in the same fifteen-minute window as one username's limit.
const SIGNIN_PER_NETWORK = () => limitFromEnv("PARLEY_LIMIT_SIGNIN_PER_NETWORK_15MIN", 300);

// Tries at one username from everywhere at once, in the same window.
const SIGNIN_PER_NAME = () => limitFromEnv("PARLEY_LIMIT_SIGNIN_PER_NAME_15MIN", 60);
const signInKey = (what: "signin" | "recover", handle: string, address: string) => (networkOf(address) === null ? `${what}:${handle}` : `${what}:${handle}:${networkOf(address)}`);

// Opening an account is allowed while this address and its network are under their hourly limits. A request from this
// machine (local tests and tools) isn't limited.
async function admitSignUp(address: string): Promise<boolean> {
  const net = networkOf(address);
  if (net === null) return true;
  if (!(await takeAttempt(`signup:${countedAs(address)}`, SIGNUP_PER_ADDRESS(), HOUR))) return false;
  if (!(await takeAttempt(`signup-day:${countedAs(address)}`, SIGNUP_PER_ADDRESS_DAY(), 24 * HOUR))) return false;
  if (!(await takeAttempt(`signup-net:${net}`, SIGNUP_PER_NETWORK(), HOUR))) return false;
  return takeAttempt("signup-all", SIGNUP_ALL(), HOUR);
}

// The checks before a password is looked at, on sign-in and on account recovery: the network's limit, then the bot check.
// A check that fails is refused. If Cloudflare can't be reached the try goes through, because the limits still apply.
async function admitSignIn(address: string, botToken: string | undefined, action: string | undefined = "signin"): Promise<ReturnType<typeof failure> | null> {
  const net = networkOf(address);
  if (net !== null && !(await takeAttempt(`signin-net:${net}`, SIGNIN_PER_NETWORK(), ATTEMPT_WINDOW_MINUTES * 60_000))) {
    return failure("auth.tooManyAttempts", { count: ATTEMPT_WINDOW_MINUTES });
  }
  if ((await checkBot(botToken, address, action)) === "failed") return failure("auth.botCheck");
  return null;
}

// The browser asks for this to show the bot check. Null when it is off.
export async function botCheckSiteKey(): Promise<string | null> {
  return turnstileSiteKey();
}

// The language once signed in. One picked on the sign-in screen becomes the account's; otherwise the account's
// own is used. Either way the cookie follows it, so the welcome screen after signing out matches.
async function settleLanguage(userId: string, picked: unknown) {
  const saved = await accountLanguage(userId);
  if (isLang(picked) && picked !== saved) await send(userId, [{ type: "settings", patch: { language: picked } }]);
  await rememberLanguage(isLang(picked) ? picked : saved);
}

// Whether a browser may sign an account in with a password or a passkey. An account with an Indian number is signed in to a
// browser only by a link from the Parley app on its own phone (lib/session-policy.ts needsAppLink); the app's own sign-in is not
// refused here.
async function browserSignInRefused(stored: string | null | undefined): Promise<boolean> {
  return needsAppLink(sessionKindOf((await headers()).get("user-agent") ?? ""), stored);
}

// `language` is the one on screen while signing up; the new account starts with it.
// The sign-up form asks as the person types whether a username is taken. Only a well-formed name is looked up, and the asks are
// limited per address, like the other sign-in checks.
export async function handleTaken(handle: string): Promise<boolean> {
  if (!HANDLE.test(handle)) return false;
  if (!(await takeAttempt(`handle-check:${limitAddress(await headers())}`, 60, 60_000))) return false;
  return !!(await userRowByHandle(handle));
}

// Whether sign-up asks for a number proved by a text message (lib/server/phone-proof.ts), and how the browser sends it.
export async function phoneProof(): Promise<PhoneProofConfig> {
  return phoneProofConfig();
}

// The number a sign-up or a change of number gives: with proving on, only the one the text message proved (`proof`, or the
// phone field when the Android app sends the proof there); otherwise what was typed, read as before.
async function givenPhone(typed: string, proof: string | undefined, countries: Parameters<typeof storedFromTyped>[1]): Promise<string | null | "invalid" | "unproved"> {
  if (!phoneProofProject()) return storedFromTyped(looksLikeProof(typed) ? "" : typed, countries);
  const token = proof ?? (looksLikeProof(typed) ? typed : "");
  if (!token) return "unproved";
  return (await phoneFromProof(token)) ?? "unproved";
}

// Usernames to offer when the one typed is taken: from the name and the username typed, letters and numbers only, each free.
export async function suggestHandles(name: string, typed: string): Promise<string[]> {
  if (typeof name !== "string" || typeof typed !== "string") return [];
  if (!(await takeAttempt(`handle-suggest:${limitAddress(await headers())}`, 30, 60_000))) return [];
  const plain = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
  const words = name.normalize("NFKD").toLowerCase().split(/\s+/).map(plain).filter(Boolean);
  const base = plain(typed) || words.join("");
  if (base.length < 2) return [];
  const year = new Date().getFullYear() % 100;
  const pool = new Set<string>();
  const add = (h: string) => {
    if (NEW_HANDLE.test(h)) pool.add(h);
  };
  if (words.length >= 2) {
    add(words[0] + words[words.length - 1]);
    add(words[words.length - 1] + words[0]);
    add(words[0][0] + words[words.length - 1]);
  }
  add(`${base}${year}`);
  add(`its${base}`);
  add(`${base}hq`);
  for (let i = 0; i < 6; i++) add(`${base.slice(0, 20)}${randomInt(10, 9999)}`);
  const list = [...pool].filter((h) => h !== typed);
  const taken = new Set((await all<{ handle: string }>("SELECT handle FROM users WHERE handle = ANY(?::text[])", [list])).map((r) => r.handle));
  return list.filter((h) => !taken.has(h)).slice(0, 3);
}

// Sign in with Google or Apple (lib/server/phone-proof.ts identityFromProof). A Google or Apple account already tied to a
// Parley account signs straight in. One that isn't says so, with the name it gives, and sign-up carries on from there with
// the same proof in place of a password.
export async function oauthSignIn(input: { proof: string; botToken?: string; language?: string; sim?: string }): Promise<Result<{ signedIn?: boolean; needsAccount?: boolean; name?: string }>> {
  const address = clientAddress(await headers());
  // From the sign-in screen or the first sign-up screen, so a check made for either counts.
  const blocked = await admitSignIn(address, input.botToken, undefined);
  if (blocked) return blocked;
  const who = await identityFromProof(input?.proof ?? "");
  if (!who) return failure("auth.oauthFailed");
  const link = await one<{ user_id: string }>("SELECT user_id FROM sign_in_links WHERE provider = ? AND subject = ?", [who.provider, who.subject]);
  if (!link) return { ok: true, needsAccount: true, name: who.name };
  const row = await one<{ id: string; phone: string | null; phone_cipher: string | null; totp_enabled: number }>("SELECT id, phone, phone_cipher, totp_enabled FROM users WHERE id = ?", [link.user_id]);
  if (!row) return failure("auth.oauthFailed");
  // Two-step verification asks for its code with the password; Google or Apple alone doesn't step around it.
  if (row.totp_enabled) return failure("auth.oauthTwoStep");
  if (await browserSignInRefused(phoneOf(row))) return failure("auth.linkFromApp");
  const refused = await mayJoin(row.id);
  if (refused) return refused;
  await startSession(row.id, validSimId(input.sim) ? input.sim : null);
  await settleLanguage(row.id, input.language);
  return { ok: true, signedIn: true };
}

// The fewest seconds a person takes from the first sign-up screen to the last: a name, a username, a password and a birthday
// filled in faster than this were filled in by a script.
const SIGN_UP_MIN_MS = 1500;

export async function signUp(input: { name: string; handle: string; password: string; phone: string; phoneProof?: string; oauth?: string; birthDate?: string; region?: string; language?: string; botToken?: string; sim?: string; took?: number; trap?: string }): Promise<Result<{ recoveryCode: string }>> {
  // Something that isn't a sign-up form at all is turned away before anything is counted or looked up.
  if (!input || typeof input !== "object" || typeof input.name !== "string" || typeof input.handle !== "string" || typeof (input.password ?? "") !== "string") return failure("auth.handleInvalid");
  // Accounts from one address are limited, so the sign-up form can't be used to try phone numbers one after another.
  const address = clientAddress(await headers());
  if (!(await admitSignUp(address))) return failure("auth.tooManyAttempts", { count: 60 });
  // A field people never see (the website's), filled in, or a form finished faster than anyone can type: a script.
  if (input.trap || (typeof input.took === "number" && input.took < SIGN_UP_MIN_MS)) return failure("auth.botCheck");
  // Refused if the check fails or Cloudflare can't be asked: stopping bulk accounts is what the check is for.
  const bot = await checkBot(input.botToken, address, "signup");
  if (bot === "failed" || bot === "unreachable") return failure("auth.botCheck");
  // Made with Google or Apple: the account is tied to that sign-in, and has no password of its own until one is set.
  const via = input.oauth ? await identityFromProof(input.oauth) : null;
  if (input.oauth && !via) return failure("auth.oauthFailed");
  if (via && (await one("SELECT 1 FROM sign_in_links WHERE provider = ? AND subject = ?", [via.provider, via.subject]))) return failure("auth.oauthTaken");
  if (via) input = { ...input, password: randomBytes(24).toString("base64url") };
  const name = input.name.trim().slice(0, 40);
  const handle = input.handle.trim().toLowerCase();
  const phone = await givenPhone(input.phone ?? "", input.phoneProof, readingCountries(null, input.region));
  const language = parseLang(input.language);
  if (!name) return failure("auth.nameMissing");
  if (reservedName(name)) return failure("auth.nameReserved");
  // Under the minimum age no account is made. The date is only checked here: it is not stored (lib/age.ts).
  const age = ageGate(input.birthDate);
  if (age === "missing") return failure("auth.birthDateNeeded");
  if (age === "tooYoung") return failure("auth.tooYoung");
  if (!NEW_HANDLE.test(handle)) return failure("auth.handleInvalid");
  const weak = passwordProblem(input.password, [handle, name]);
  if (weak) return failure(weak, { min: PASSWORD_MIN });
  if (phone === "invalid") return failure("auth.phoneInvalid");
  if (phone === "unproved") return failure("auth.phoneUnproved");
  // An account made from India needs its number: it is tied to a SIM (lib/session-policy.ts), and that is checked by the number.
  if (phone === null && input.region === "IN") return failure("auth.phoneRequired");
  if (simNeeded(sessionKindOf((await headers()).get("user-agent") ?? ""), phone, input.sim, simRuleOff())) return failure("auth.simNeeded");
  if (await userRowByHandle(handle)) return failure("auth.handleTaken");
  const proved = !!phoneProofProject() && !!phone;
  // Made beside the accounts already signed in here: refused past the limit, or when family rules keep this device to one.
  const refused = await mayJoin(null);
  if (refused) return refused;

  const id = `u_${crypto.randomUUID()}`;
  const recoveryCode = newRecoveryCode();
  const passwordHash = await hashPassword(input.password);
  const hue = randomInt(0, 360);
  // The handle and the phone number are looked at again inside the write, so two sign-ups at once can't both take them.
  const made = await tx<Failure | true>(async () => {
    if (await userRowByHandle(handle)) return failure("auth.handleTaken");
    // Numbers are kept as their marks and sealed copies (lib/server/at-rest.ts): a number is taken when its mark is.
    if (phone && !(await freeNumber(phone, null, proved))) return failure("auth.phoneTaken");
    const kept = phoneColumns(id, phone);
    await run(
      `INSERT INTO users (id, handle, phone, phone_cipher, phone_proved, name, about, hue, password_hash, recovery_hash, totp_enabled, created_at)
         VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?, 0, ?)`,
      [id, handle, kept.phone, kept.phone_cipher, proved ? 1 : 0, name, hue, passwordHash, sha256(normaliseCode(recoveryCode)), Date.now()],
    );
    if (via) await run("INSERT INTO sign_in_links (provider, subject, user_id, created_at) VALUES (?, ?, ?, ?)", [via.provider, via.subject, id, Date.now()]);
    const me: User = { id, name, handle, phone: phone ?? "", hue, about: "", photo: "", banner: "", online: true, lastSeen: null, isMe: true };
    // The look this browser already has (dark, say) stays as it is; the Android app sends no cookie and gets the default.
    const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
    await writeDoc(id, emptyState(me, { ...defaultSettings(), language, theme }));
    return true;
  });
  if (made !== true) return made;
  await startSession(id, validSimId(input.sim) ? input.sim : null);
  await rememberLanguage(language);
  return { ok: true, recoveryCode };
}

// `language` is set only when the person picked one on the sign-in screen; it then becomes the account's.
export async function signIn(input: { handle: string; password: string; code?: string; language?: string; botToken?: string; sim?: string }): Promise<Result<{ needsCode?: boolean }>> {
  if (typeof input?.handle !== "string" || typeof input.password !== "string" || input.password.length > PASSWORD_MOST) return failure("auth.mismatch");
  const handle = input.handle.trim().toLowerCase();
  // Counted before the password is checked, so a burst of guesses can't all get past the limit together: ten from one network,
  // and more from everywhere together, so someone guessing at a name from elsewhere can't keep its owner out.
  const key = signInKey("signin", handle, clientAddress(await headers()));
  if (!(await countAttempt(key)) || !(await takeAttempt(`signin-all:${handle}`, SIGNIN_PER_NAME(), ATTEMPT_WINDOW_MINUTES * 60_000))) return failure("auth.tooManyAttempts", { count: ATTEMPT_WINDOW_MINUTES });
  const blocked = await admitSignIn(clientAddress(await headers()), input.botToken);
  if (blocked) return blocked;
  const row = await userRowByHandle(handle);
  if (!(row ? await verifyPassword(input.password, row.password_hash) : await verifyNobody(input.password)) || !row) return failure("auth.mismatch");
  if (await browserSignInRefused(phoneOf(row))) return failure("auth.linkFromApp");
  const refused = await mayJoin(row.id);
  if (refused) return refused;
  if (row.totp_enabled) {
    if (!input.code) return { ok: true, needsCode: true };
    if (!(await spendTotp(row.id, openAtRest(row.totp_secret, totpBind(row.id)), input.code))) return failure("auth.codeWrong");
  }
  await clearAttempts(key);
  if (needsRehash(row.password_hash)) await run("UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?", [await hashPassword(input.password), row.id, row.password_hash]);
  await startSession(row.id, validSimId(input.sim) ? input.sim : null);
  await settleLanguage(row.id, input.language);
  return { ok: true };
}

export async function recoverAccount(input: { handle: string; recoveryCode: string; password: string; language?: string; botToken?: string }): Promise<Result<{ recoveryCode: string }>> {
  if (typeof input?.handle !== "string" || typeof input.password !== "string" || typeof input.recoveryCode !== "string") return failure("auth.recoveryMismatch");
  const handle = input.handle.trim().toLowerCase();
  const key = signInKey("recover", handle, clientAddress(await headers()));
  if (!(await countAttempt(key))) return failure("auth.tooManyAttempts", { count: ATTEMPT_WINDOW_MINUTES });
  const blocked = await admitSignIn(clientAddress(await headers()), input.botToken);
  if (blocked) return blocked;
  const row = await userRowByHandle(handle);
  if (!row || row.recovery_hash !== sha256(normaliseCode(input.recoveryCode))) return failure("auth.recoveryMismatch");
  if (await browserSignInRefused(phoneOf(row))) return failure("auth.linkFromApp");
  const weak = passwordProblem(input.password, [row.handle, row.name]);
  if (weak) return failure(weak, { min: PASSWORD_MIN });
  const refused = await mayJoin(row.id);
  if (refused) return refused;
  const passwordHash = await hashPassword(input.password);
  const recoveryCode = newRecoveryCode();
  const ended = await tx<string[] | Failure>(async () => {
    // The code is checked again inside the write, so a code that has just been used can't be used again.
    const current = await one<{ recovery_hash: string }>("SELECT recovery_hash FROM users WHERE id = ?", [row.id]);
    if (!current || current.recovery_hash !== sha256(normaliseCode(input.recoveryCode))) return failure("auth.recoveryMismatch");
    await run("UPDATE users SET password_hash = ?, recovery_hash = ? WHERE id = ?", [passwordHash, sha256(normaliseCode(recoveryCode)), row.id]);
    const ids = (await all<{ id: string }>("SELECT id FROM sessions WHERE user_id = ?", [row.id])).map((r) => r.id);
    await run("DELETE FROM sessions WHERE user_id = ?", [row.id]);
    return ids;
  });
  if (!Array.isArray(ended)) return ended;
  await dropSessions(ended);
  await clearAttempts(key);
  await startSession(row.id);
  await settleLanguage(row.id, input.language);
  return { ok: true, recoveryCode };
}

// Signs the active account out of this browser. Another account still signed in here becomes the active one (`next`); with
// none, the browser is signed out.
export async function signOut(): Promise<{ next: string | null }> {
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) {
    if (session) {
      await run("DELETE FROM sessions WHERE id = ?", [session.sessionId]);
      await dropSessions([session.sessionId]);
    }
    (await cookies()).delete(SESSION_COOKIE);
    return { next: await settleActive() };
  }
  return { next: (await removeHeld(session.userId)).next };
}

// ----- More than one account on this browser (lib/server/wallet.ts) -----

// The accounts signed in here, for the Accounts sheet, and why another can't be added (null when it can).
export async function accountsHere(): Promise<{ accounts: DeviceAccount[]; addRefused: Failure | null; max: number }> {
  if (!(await requireUser())) return { accounts: [], addRefused: null, max: MAX_ACCOUNTS };
  const accounts = await deviceAccounts();
  return { accounts, addRefused: await addRefusal(), max: MAX_ACCOUNTS };
}

// Makes another account signed in here the active one. Every action after this acts as that account.
export async function switchAccount(userId: string): Promise<Result> {
  if (typeof userId !== "string" || !(await activateHeld(userId))) return failure("accounts.notHere");
  return { ok: true };
}

// Takes one account off this browser: its session ends, and so do its alerts here. `next` is the account active afterwards
// (the same one, unless the one removed was active), or null when nobody is left.
export async function removeAccountHere(userId: string): Promise<Result<{ next: string | null }>> {
  if (!(await requireUser()) || typeof userId !== "string") return failure("session.signInAgain");
  const out = await removeHeld(userId);
  if (!out.removed) return failure("accounts.notHere");
  return { ok: true, next: out.next };
}

// Signs every account on this browser out.
export async function signOutAllHere(): Promise<Result> {
  await removeAllHeld();
  return { ok: true };
}

// The account active on this browser now, once a session that has ended has given way to the next account here. The page
// asks when it may be out of step: after a sign-in or a switch, or when its stream or its sync was refused.
export async function activeAccount(): Promise<{ id: string; name: string; handle: string; hue: number; photo: string } | null> {
  const id = await settleActive();
  const row = id ? await userRow(id) : undefined;
  return row ? { id: row.id, name: row.name, handle: row.handle, hue: row.hue, photo: row.photo ? photoPath(row.photo, row.photo_motion) : "" } : null;
}

export async function changePassword(input: { current: string; next: string }): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  if (!checkAgainAllowed(session.userId)) return failure("auth.tooManyAttempts", { count: ATTEMPT_WINDOW_MINUTES });
  const row = await userRow(session.userId);
  if (!row || !(await verifyPassword(input.current, row.password_hash))) return failure("settings.passwordWrong");
  const weak = passwordProblem(input.next, [row.handle, row.name]);
  if (weak) return failure(weak, { min: PASSWORD_MIN });
  const hash = await hashPassword(input.next);
  await run("UPDATE users SET password_hash = ? WHERE id = ?", [hash, row.id]);
  await revokeOtherDevices(row.id, session.sessionId);
  void alertSecurityChange(row.id, "password");
  return { ok: true };
}

// Whether this is the signed-in person's password: the way to turn off a face lock when the device's own lock can't be asked.
// Rate-limited as every password check is.
export async function checkMyPassword(password: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId || !checkAgainAllowed(userId)) return failure("settings.passwordIncorrect");
  const row = await userRow(userId);
  if (!row || !(await verifyPassword(password, row.password_hash))) return failure("settings.passwordIncorrect");
  return { ok: true };
}

export async function regenerateRecoveryCode(password: string): Promise<Result<{ recoveryCode: string }>> {
  const userId = await requireUser();
  if (!userId || !checkAgainAllowed(userId)) return failure("settings.passwordIncorrect");
  const row = await userRow(userId);
  if (!row || !(await verifyPassword(password, row.password_hash))) return failure("settings.passwordIncorrect");
  const code = newRecoveryCode();
  await run("UPDATE users SET recovery_hash = ? WHERE id = ?", [sha256(normaliseCode(code)), row.id]);
  void alertSecurityChange(row.id, "recovery");
  return { ok: true, recoveryCode: code };
}

// Sends one alert to each of this person's own devices, in their language. It reports how many devices got it, so the
// screen can say whether alerts are set up at all. It never reaches anyone else.
export async function sendTestAlert(): Promise<Result<{ devices: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allow("testAlert", userId)) return failure("channels.tooMany");
  const lang = await accountLanguage(userId);
  const devices = await sendTestPush(userId, { title: "Parley", body: t(lang, "settings.notify.testBody"), tag: "test-alert", url: "/settings" });
  return { ok: true, devices };
}

export async function setupTwoStep(): Promise<Result<{ secret: string; uri: string }>> {
  const userId = await requireUser();
  const row = userId ? await userRow(userId) : undefined;
  if (!row) return failure("session.signInAgain");
  if (row.totp_enabled) return failure("settings.twoStepAlreadyOn");
  const secret = newTotpSecret();
  // Kept sealed under the server's data key (lib/server/at-rest.ts).
  await run("UPDATE users SET totp_secret = ?, totp_enabled = 0, totp_last_step = NULL WHERE id = ?", [sealAtRest(secret, totpBind(row.id)), row.id]);
  return { ok: true, secret, uri: totpUri(row.handle, secret) };
}

export async function confirmTwoStep(code: string): Promise<Result> {
  const userId = await requireUser();
  if (userId && !checkAgainAllowed(userId)) return failure("auth.tooManyAttempts", { count: ATTEMPT_WINDOW_MINUTES });
  const row = userId ? await userRow(userId) : undefined;
  if (!row || !row.totp_secret) return failure("settings.twoStepRestart");
  if (!(await spendTotp(row.id, openAtRest(row.totp_secret, totpBind(row.id)), code))) return failure("auth.codeWrong");
  await run("UPDATE users SET totp_enabled = 1 WHERE id = ?", [row.id]);
  return { ok: true };
}

export async function disableTwoStep(password: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId || !checkAgainAllowed(userId)) return failure("settings.passwordIncorrect");
  const row = await userRow(userId);
  if (!row || !(await verifyPassword(password, row.password_hash))) return failure("settings.passwordIncorrect");
  await run("UPDATE users SET totp_enabled = 0, totp_secret = NULL, totp_last_step = NULL WHERE id = ?", [row.id]);
  void alertSecurityChange(row.id, "twoStepOff");
  return { ok: true };
}

export async function setPhone(raw: string, region?: string, proof?: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allow("number", userId)) return failure("auth.tooManyAttempts", { count: 60 });
  const currentRow = await one<{ id: string; phone: string | null; phone_cipher: string | null }>("SELECT id, phone, phone_cipher FROM users WHERE id = ?", [userId]);
  const current = currentRow ? phoneOf(currentRow) : null;
  // With proving on, a new number is proved by a text message like the first; an account keeps one once it has one.
  const phone = await givenPhone(raw, proof, readingCountries(current, region));
  if (phone === "invalid") return failure("auth.phoneInvalid");
  if (phone === "unproved") return failure("auth.phoneUnproved");
  // As at sign-up: from India an account keeps a number, so removing it in Settings can't step around the SIM rule. A new
  // number applies the rule afresh: a browser's password sign-in reads it (browserSignInRefused), and the app's SIM check
  // asks for the binding again when it next opens or comes to the front (sim-cover.tsx).
  if (phone === null && region === "IN") return failure("auth.phoneRequired");
  // An Indian number is taken on only in the app, where its SIM is looked for next (SimCheck.kt).
  if (phone !== current && isIndianMobile(phone) && !simRuleOff() && sessionKindOf((await headers()).get("user-agent") ?? "") !== "app") return failure("auth.simNeeded");
  // Checking that the number is free and saving it are one write, so two people can't take the same number at once.
  return tx<Result>(async () => {
    const proved = !!phoneProofProject() && !!phone;
    if (phone && !(await freeNumber(phone, userId, proved))) return failure("auth.phoneTaken");
    const kept = phoneColumns(userId, phone);
    await run("UPDATE users SET phone = ?, phone_cipher = ?, phone_proved = ? WHERE id = ?", [kept.phone, kept.phone_cipher, proved ? 1 : 0, userId]);
    if (phone !== current) await untieSims(userId);
    return { ok: true };
  });
}

// Devices that signed in to this account after this one did, in the last week: the chat list shows each once as a security
// notice ("New sign-in on Chrome on Windows"), so a sign-in that wasn't the person is seen where they look first.
export async function recentSignIns(): Promise<{ id: string; device: string; at: number }[]> {
  const session = await currentSession();
  if (!session) return [];
  const mine = await one<{ created_at: number }>("SELECT created_at FROM sessions WHERE id = ?", [session.sessionId]);
  if (!mine) return [];
  const since = Math.max(Number(mine.created_at), Date.now() - 7 * 86_400_000);
  const rows = await all<{ id: string; device: string; created_at: number }>(
    "SELECT id, device, created_at FROM sessions WHERE user_id = ? AND id <> ? AND created_at > ? ORDER BY created_at DESC LIMIT 3",
    [session.userId, session.sessionId, since],
  );
  return rows.map((r) => ({ id: r.id, device: r.device, at: Number(r.created_at) }));
}

export async function signOutOtherDevices(): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  await revokeOtherDevices(session.userId, session.sessionId);
  return { ok: true };
}

// ----- Linking a new browser (lib/server/device-link.ts) -----

const LINK_COOKIE = "parley_link";

// On a signed-in browser: a QR code and a six-digit code for the new browser, good for two minutes.
export async function startDeviceLink(): Promise<Result<LinkCode>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return { ok: true, ...(await startLink(userId, await requestOrigin())) };
}

export async function cancelDeviceLink(id: string): Promise<Result> {
  const userId = await requireUser();
  if (userId) await cancelLink(userId, id);
  return { ok: true };
}

// Allow or refuse the new browser that used this account's code.
export async function decideDeviceLink(id: string, allow: boolean): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await decideLink(userId, id, allow === true);
}

// On the new browser: use a typed code or a scanned QR token, then wait for the other device to decide.
// The browser's secret for waiting is an httpOnly cookie, so the page's scripts never see it.
// A browser that is signed in already can use a code to add another account (Settings → Accounts), within the limit.
export async function claimDeviceLink(input: { code?: string; token?: string }): Promise<Result<{ device: string; decideBy: number }>> {
  const signedIn = await currentUserId();
  if (signedIn && isGuestId(signedIn)) return failure("device.alreadySignedIn");
  if (signedIn) {
    const refused = await mayJoin(null);
    if (refused) return refused;
  }
  const h = await headers();
  const source = clientAddress(h);
  const out = await claimLink({ code: input?.code, token: input?.token }, h.get("user-agent") ?? "", source);
  if (!out.ok) return out;
  (await cookies()).set(LINK_COOKIE, out.secret, cookieOptions(await cookieSecure(), Math.ceil((out.decideBy - Date.now()) / 1000) + 30));
  return { ok: true, device: out.device, decideBy: out.decideBy };
}

type DeviceLinkState = "waiting" | "approved" | "denied" | "expired" | "cancelled" | "gone" | "refused";

// How the new browser's request stands. Once it's allowed, this makes the new browser's own session, beside any other account
// signed in here (`refused`, with the reason, when the limit or family rules keep it out).
export async function deviceLinkStatus(): Promise<{ state: DeviceLinkState; decideBy?: number; problem?: Failure }> {
  const jar = await cookies();
  const secret = jar.get(LINK_COOKIE)?.value;
  if (!secret) return { state: "gone" };
  const out = await pollLink(secret);
  if (out.state === "waiting") return out;
  jar.delete(LINK_COOKIE);
  if (out.state !== "approved") return { state: out.state };
  const refused = await mayJoin(out.userId);
  if (refused) return { state: "refused", problem: refused };
  const reqHeaders = await headers();
  const ua = reqHeaders.get("user-agent") ?? "";
  const device = deviceLabel(ua);
  if (!(await activateHeld(out.userId))) await adoptSession(await createSession(out.userId, device, sessionKindOf(ua), null, clientAddress(reqHeaders)), out.userId);
  await rememberLanguage(await accountLanguage(out.userId));
  linked(out.userId, out.id, device);
  return { state: "approved" };
}

// The new browser stops waiting.
export async function withdrawDeviceLink(): Promise<void> {
  const jar = await cookies();
  const secret = jar.get(LINK_COOKIE)?.value;
  if (secret) await withdrawLink(secret);
  jar.delete(LINK_COOKIE);
}

export async function securityStatus(): Promise<{ twoStep: boolean }> {
  const userId = await requireUser();
  const row = userId ? await userRow(userId) : undefined;
  return { twoStep: !!row?.totp_enabled };
}

// ----- Passkeys (lib/server/passkeys.ts) -----

export async function passkeysList(): Promise<{ passkeys: PasskeyInfo[] }> {
  const userId = await requireUser();
  return { passkeys: userId ? await passkeysOf(userId) : [] };
}

// The options the browser needs to make a new passkey for the signed-in person.
export async function passkeyRegisterOptions(): Promise<Result<{ options: PublicKeyCredentialCreationOptionsJSON }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const options = await beginRegistration(userId);
  if (options === "limit") return failure("passkey.limit", { max: MAX_PASSKEYS });
  if (!options) return failure("session.signInAgain");
  return { ok: true, options };
}

export async function passkeyRegisterFinish(response: RegistrationResponseJSON, name: string): Promise<Result<{ passkey: PasskeyInfo }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const passkey = await finishRegistration(userId, response, typeof name === "string" ? name : "");
  if (!passkey) return failure("passkey.failed");
  void alertSecurityChange(userId, "passkey");
  return { ok: true, passkey };
}

export async function passkeyRemove(id: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof id !== "string" || !(await removePasskey(userId, id))) return failure("passkey.notFound");
  return { ok: true };
}

// The options for signing in with any passkey: none names a person, the passkey does.
export async function passkeySignInOptions(): Promise<Result<{ options: PublicKeyCredentialRequestOptionsJSON }>> {
  // Each asks for a row of its own, and anyone can ask: limited per address.
  if (!takeTurn(`passkey-ask:${limitAddress(await headers())}`, 60, 60_000)) return failure("auth.tooManyAttempts", { count: 1 });
  return { ok: true, options: await beginSignIn() };
}

export async function passkeySignIn(response: AuthenticationResponseJSON, language?: string): Promise<Result> {
  const userId = await finishSignIn(response);
  if (!userId) return failure("passkey.signInFailed");
  const who = await userRow(userId);
  if (await browserSignInRefused(who ? phoneOf(who) : null)) return failure("auth.linkFromApp");
  const refused = await mayJoin(userId);
  if (refused) return refused;
  await startSession(userId);
  await settleLanguage(userId, language);
  return { ok: true };
}

export async function getDevices(): Promise<{ devices: { id: string; device: string; lastSeen: number; createdAt: number; current: boolean; ip: string | null; name: string | null }[] }> {
  const session = await currentSession();
  if (!session) return { devices: [] };
  return {
    devices: (await listDevices(session.userId)).map((d) => ({ id: d.id, device: d.device, lastSeen: d.last_seen, createdAt: d.created_at, current: d.id === session.sessionId, ip: d.ip, name: d.name })),
  };
}

// What a person calls one of their own devices, in Linked devices (forty characters at most; empty for its own name again).
export async function nameDevice(sessionId: string, name: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof sessionId !== "string" || typeof name !== "string") return failure("session.signInAgain");
  await renameDevice(userId, sessionId, name.trim().replace(/\s+/g, " ").slice(0, 40));
  return { ok: true };
}

export async function removeDevice(sessionId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  await revokeDevice(userId, sessionId);
  return { ok: true };
}

export async function deleteAccount(password: string): Promise<Result<{ next: string | null }>> {
  const userId = await requireUser();
  if (!userId || !checkAgainAllowed(userId)) return failure("settings.passwordIncorrect");
  const row = await userRow(userId);
  if (!row || !(await verifyPassword(password, row.password_hash))) return failure("settings.passwordIncorrect");
  // Each contact sees the placeholder's name in the language they use Parley in.
  const placeholder = async (contact: string): Promise<User> => ({
    id: row.id,
    name: t(await accountLanguage(contact), "settings.deleteAccount.name"),
    handle: "deleted",
    phone: "",
    hue: 0,
    about: "",
    photo: "", banner: "",
    online: false,
    lastSeen: null,
    isMe: false,
  });
  // Parley Plus first: its subscription is cancelled and its Stripe customer deleted. If Stripe can't be asked, the account stays,
  // so that nothing keeps charging for an account that is gone.
  if (!(await closeBillingFor(row.id))) return failure("billing.cancelFailed");
  // The account goes in one write: its groups are left, its contacts are told, its rows are removed and its copy is forgotten.
  const sessionIds = await tx(async () => {
    const ids = (await all<{ id: string }>("SELECT id FROM sessions WHERE user_id = ?", [row.id])).map((r) => r.id);
    const contacts = await contactsOf(row.id);
    const groups = await all<{ id: string }>("SELECT c.id FROM chats c JOIN chat_members m ON m.chat_id = c.id WHERE m.user_id = ? AND c.kind != 'direct'", [row.id]);
    for (const g of groups) await leaveChat(row.id, g.id);
    for (const c of contacts) await send(c, [{ type: "upsertUsers", users: [await placeholder(c)] }]);
    await run("DELETE FROM blocks WHERE user_id = ? OR blocked_id = ?", [row.id, row.id]);
    await run("DELETE FROM push_subscriptions WHERE user_id = ?", [row.id]);
    // Their own view once files and the records of who opened them, and the reports they made.
    await run("DELETE FROM view_once_opens WHERE user_id = ? OR message_id IN (SELECT message_id FROM view_once WHERE sender_id = ?)", [row.id, row.id]);
    await run("DELETE FROM view_once WHERE sender_id = ?", [row.id]);
    await run("DELETE FROM reports WHERE reporter_id = ?", [row.id]);
    // A group photo they set stays with the group.
    for (const { id } of await all<{ id: string }>("SELECT id FROM media WHERE owner_id = ? AND id NOT IN (SELECT photo FROM chats WHERE photo IS NOT NULL)", [row.id])) await removeMedia(id);
    await forgetMeet(row.id);
    // Imported chats kept for the devices of the account: their stored bytes go with the account.
    await purgeVault(row.id);
    // The account's chat backup: its sealed parts go now, and its rows with the account.
    await purgeBackups(row.id);
    // Its old messages, put away in bundles (lib/server/archive.ts).
    await purgeArchive(row.id);
    const number = phoneOf(row);
    if (number && isIndianMobile(number)) await keepRegistration({ id: row.id, name: row.name, handle: row.handle, phone: number, createdAt: Number(row.created_at) });
    await run("DELETE FROM users WHERE id = ?", [row.id]);
    forgetDoc(row.id);
    return ids;
  });
  await dropSessions(sessionIds);
  // Its session here has gone with it: another account signed in on this browser becomes the active one, if there is one.
  return { ok: true, next: await settleActive() };
}

// ----- Username -----

export async function usernameStatus(): Promise<{ handle: string; nextChangeAt: number | null }> {
  const userId = await requireUser();
  const row = userId ? await userRow(userId) : undefined;
  return { handle: row?.handle ?? "", nextChangeAt: row ? nextHandleChange(row) : null };
}

export async function changeUsername(handle: string): Promise<Result<{ handle: string; nextChangeAt: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await changeHandle(userId, handle);
  if (!out.ok) return out;
  return { ok: true, handle: out.handle!, nextChangeAt: out.nextChangeAt! };
}

// ----- Chat lock (one PIN for every locked chat; see lib/server/chat-lock.ts) -----

// A refusal has a code (errors.pin.*) and, while wrong PINs make the person wait, when the wait ends.
export type PinResult = PinOutcome;

export async function chatLockStatus(): Promise<{ hasPin: boolean; retryAt: number | null }> {
  const userId = await requireUser();
  return userId ? await lockState(userId) : { hasPin: false, retryAt: null };
}

// Opens Locked chats on this screen. Nothing on the server changes; it only checks the PIN.
export async function openLockedChats(pin: string): Promise<PinResult> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await checkPin(userId, pin);
}

export async function lockChat(chatId: string, newPin?: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await lockChatEngine(userId, chatId, newPin);
}

export async function unlockChat(chatId: string, pin: string): Promise<PinResult> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await unlockChatEngine(userId, chatId, pin);
}

export async function changeChatLockPin(current: string, next: string): Promise<PinResult> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await changePin(userId, current, next);
}

export async function turnOffChatLock(pin: string): Promise<PinResult> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await removeChatLock(userId, pin);
}

// ----- State -----

export async function fetchState(): Promise<State> {
  const userId = await requireCaller();
  const state = userId ? await projectState(userId) : null;
  if (!state) throw new Error("signed-out");
  return state;
}

// The messages of one chat older than `before` (a time), a page at a time, oldest first. The browser asks
// for these after the newest page (lib/server/projection.ts), so the whole history reaches it in the background.
export async function olderMessages(chatId: string, before: number): Promise<{ ok: true; messages: Message[]; more: boolean } | Failure> {
  const userId = await requireUser();
  const doc = userId ? await readDoc(userId) : null;
  if (!doc || !doc.chats.some((c) => c.id === chatId)) return failure("chats.gone");
  const byTime = (a: Message, b: Message) => a.createdAt - b.createdAt;
  const list = (doc.messages[chatId] ?? []).filter((m) => m.createdAt <= before).sort(byTime);
  // Older messages put away (lib/server/archive.ts) fill the page after the table's. A message in both is read from the table.
  const floor = list.length >= HISTORY_PAGE ? list[list.length - HISTORY_PAGE].createdAt : -Infinity;
  const chat = doc.chats.find((c) => c.id === chatId);
  const ttl = chat && chat.disappearing !== "off" ? (TIMER_MS[chat.disappearing] ?? 0) : 0;
  const away = await archivedPage(userId!, chatId, before, HISTORY_PAGE, floor, ttl);
  const here = new Set(list.map((m) => m.id));
  const merged = away.messages.length ? [...away.messages.filter((m) => !here.has(m.id)), ...list].sort(byTime) : list;
  const messages = await hydrateMessages(merged.slice(-HISTORY_PAGE));
  return { ok: true, messages, more: merged.length > messages.length || away.more };
}

// Messages this browser holds but couldn't open, as the server keeps them (sealed), so it can try them again once their
// keys have come (a group session's key, earlier messages shared from another device, Ask again). The browser's copy on the
// device keeps what it opened, not the envelopes, so it asks for these few again. Only the person's own copy is read.
export async function sealedMessages(ids: string[]): Promise<Message[]> {
  const userId = await requireUser();
  if (!userId || !Array.isArray(ids) || ids.length === 0) return [];
  const want = new Set(ids.filter((id) => typeof id === "string").slice(0, 500));
  const doc = await readDoc(userId);
  if (!doc) return [];
  const found: Message[] = [];
  for (const list of Object.values(doc.messages)) for (const m of list) if (want.has(m.id) && m.cipher) found.push(m);
  return hydrateMessages(found);
}

// The card for the first link in a text message the browser is about to send. The message is sealed on the browser, so
// this is the only place the link is read: the server fetches the page, keeps nothing, and the card goes into the message.
export async function linkPreviewFor(url: string): Promise<LinkPreview | null> {
  const userId = await requireUser();
  if (!userId || !takeTurn(`preview:${userId}`, 120, 60_000)) return null;
  return previewForSend(userId, url);
}

export async function commit(op: Op, clientId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allowChange(userId, op)) return failure("channels.tooMany");
  return await commitOp(userId, op, clientId);
}

// Opens a view once photo or video. Refused if this person has opened it before, on any device. On success
// the media route serves the file to them one time, in the next minute.
export async function openViewOnceMessage(messageId: string): Promise<Result<{ src: string; kind: "image" | "video" | "voice" | "text" }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof messageId !== "string" || messageId.length > 100) return failure("media.viewOnceGone");
  const out = await openViewOnce(userId, messageId);
  if (!out.ok) return out;
  return { ok: true, src: out.src!, kind: out.kind! };
}

// Asks its sender for a view once message again, having opened it; and, on the sender's side, says it has been sent again.
export async function askViewOnceAgain(messageId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof messageId !== "string" || messageId.length > 100 || !takeTurn(`once-ask:${userId}`, 30, 3_600_000)) return failure("media.viewOnceGone");
  return await askViewOnce(userId, messageId);
}

export async function viewOnceSentAgain(messageId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof messageId !== "string" || messageId.length > 100) return failure("media.viewOnceGone");
  return await resentViewOnce(userId, messageId);
}

export async function findPeople(query: string): Promise<User[]> {
  const userId = await requireUser();
  if (!userId || typeof query !== "string" || !takeTurn(`find:${userId}`, 60, 60_000)) return [];
  const digits = query.replace(/\D/g, "");
  if (query.trim().length < 2 && digits.length < 4) return [];
  return await searchDirectory(userId, query);
}

// The most numbers one import checks. A phone's whole contact list is usually a few hundred.
const IMPORT_MAX = 500;

// Finds the people on Parley among numbers picked from the phone's contacts. Nothing is kept: the numbers are checked and
// dropped, and no list of them is written. Each person found comes back as search shows them.
export async function findByNumbers(numbers: string[], region?: string): Promise<Result<{ people: User[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!Array.isArray(numbers) || numbers.some((n) => typeof n !== "string")) return failure("contacts.noNumbers");
  if (numbers.length > IMPORT_MAX) return failure("contacts.tooMany", { max: IMPORT_MAX });
  if (!takeTurn(`import:${userId}`, 10, 60 * 60_000)) return failure("contacts.importLimited");
  // Each number is read in the person's own country (from their number) and then in the browser's region, so "0412 345 678",
  // "412345678" and "+61 412 345 678" find the same person (lib/server/phone.ts). The digits as typed are tried too, since
  // older numbers were stored that way.
  const ownRow = await one<{ id: string; phone: string | null; phone_cipher: string | null }>("SELECT id, phone, phone_cipher FROM users WHERE id = ?", [userId]);
  const own = (ownRow ? phoneOf(ownRow) : null) ?? "";
  const countries = readingCountries(own, region);
  const phones = new Set<string>();
  for (const raw of numbers) {
    for (const form of matchForms(raw.slice(0, 40).trim(), countries)) phones.add(form);
  }
  if (phones.size === 0) return failure("contacts.noNumbers");
  return { ok: true, people: await usersByPhones(userId, Array.from(phones)) };
}

export async function openDirect(otherId: string): Promise<Result<{ chatId: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allow("chat", userId)) return failure("channels.tooMany");
  // A guest in a call has no account to chat with.
  if (isGuestId(otherId)) return failure("contacts.notOnParley");
  const out = await createDirect(userId, otherId);
  if (!out.ok) return out;
  return { ok: true, chatId: out.chatId! };
}

// This person's contact link token, for their QR code (Settings → QR code). `reset` makes a new one, and the old code
// and link stop working.
export async function myContactLink(reset = false): Promise<Result<{ token: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (reset === true) await contactLinkFor(userId, true);
  return { ok: true, token: await shortLinkFor(userId) };
}

// The short-lived code for the QR screen (two minutes), with the server's own clock so the countdown doesn't depend on the
// device's. Rate-limited, as each call makes a token.
export async function myContactCode(fresh = false): Promise<Result<{ token: string; expiresAt: number; now: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!takeTurn(`qrcode:${userId}`, 30, 60_000)) return failure("qr.tooMany");
  const code = await contactCodeFor(userId, fresh === true);
  return { ok: true, ...code, now: Date.now() };
}

// Message, on the card a contact link opens: the one-to-one chat with the link's owner. Allowed under their "My contacts"
// choice, since they shared the link; never under "Nobody" or a block (lib/server/contact-links.ts).
// The card behind a contact link, for the QR sheet, which shows it in place when a code is scanned (qr-code.tsx): whose it
// is and whether they can be messaged, as the link's own page shows (/add/<token>).
export async function contactCard(token: string): Promise<Result<{ card: ContactLinkCard }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof token !== "string") return failure("qr.invalid");
  const card = await contactLinkCard(userId, token);
  return card ? { ok: true, card } : failure("qr.invalid");
}

export async function openContactLink(token: string): Promise<Result<{ chatId: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof token !== "string") return failure("qr.invalid");
  return await openByContactLink(userId, token);
}

// People a group couldn't take because of their "Groups" privacy choice. The screen names them in the
// person's language (RefusedSheet in components/parley/group-admin.tsx).
type RefusedAdds = { refused: Refused };

// An encrypted group (lib/e2e/group.ts) sends its sealed name and description, and the envelope that carries its key; a legacy one sends
// its plain name and description.
export async function newGroup(input: {
  name: string;
  description: string;
  memberIds: string[];
  communityId: string | null;
  hue: number;
  nameCipher?: string;
  descriptionCipher?: string;
  keyEnvelope?: string;
}): Promise<Result<{ chatId: string } & RefusedAdds>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allow("group", userId)) return failure("channels.tooMany");
  const out = await createGroup(userId, input);
  if (!out.ok) return out;
  const refused = out.refused ?? [];
  return { ok: true, chatId: out.chatId!, refused };
}

// Adds people to a group from its info screen. Anyone their own privacy keeps out is named; the rest are added. In an encrypted group,
// `keyEnvelope` carries the group's key to them.
export async function addGroupMembers(chatId: string, memberIds: string[], keyEnvelope?: string): Promise<Result<{ added: string[] } & RefusedAdds>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof chatId !== "string") return failure("chats.gone");
  const out = await addMembers(userId, chatId, memberIds, keyEnvelope);
  if (!out.ok) return out;
  const refused = out.refused ?? [];
  return { ok: true, added: out.added ?? [], refused };
}

// The address people open Parley at, for links Parley writes into messages.
async function requestOrigin(): Promise<string> {
  // The address set for the server (PARLEY_PUBLIC_URL), when there is one, so no request header can change it.
  const configured = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (configured && /^https?:\/\/[A-Za-z0-9.\-:[\]]+$/.test(configured)) return configured;
  const h = await headers();
  const raw = (h.get("x-forwarded-host") ?? h.get("host") ?? "localhost").split(",")[0].trim();
  const host = /^[A-Za-z0-9.\-:[\]]+$/.test(raw) ? raw : "localhost";
  const local = /^(localhost|127\.|\[::1\])/.test(host);
  const proto = (h.get("x-forwarded-proto") ?? (local ? "http" : "https")).split(",")[0].trim() === "http" ? "http" : "https";
  return `${proto}://${host}`;
}

// The people their privacy kept out of a group, who can be sent its invite link: each one's one-to-one chat with you. The browser sends
// the message (lib/e2e/group.ts), since the link's key must not reach the server.
export async function inviteRefused(chatId: string, userIds: string[]): Promise<Result<{ targets: { userId: string; chatId: string }[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof chatId !== "string" || !Array.isArray(userIds) || userIds.some((x) => typeof x !== "string")) return failure("chats.gone");
  const out = await inviteTargets(userId, chatId, userIds);
  if (!out.ok) return out;
  return { ok: true, targets: out.targets ?? [] };
}

// The devices a group's key is sealed to, for the people given (lib/server/e2e.ts groupDevicesOf). chatId is null for a group not made yet.
export async function groupDevices(chatId: string | null, userIds: string[]): Promise<Result<{ devices: DeviceInfo[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (chatId !== null && typeof chatId !== "string") return failure("chats.gone");
  if (!Array.isArray(userIds) || userIds.length > 500 || userIds.some((x) => typeof x !== "string")) return failure("e2e.badKeys");
  const devices = await groupDevicesOf(userId, chatId, userIds);
  if (!devices) return failure("e2e.notAllowed");
  return { ok: true, devices };
}

// This person's own devices, to seal a group's key to them when they join (lib/e2e/group.ts). Read-only.
export async function ownDevices(): Promise<Result<{ devices: DeviceInfo[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return { ok: true, devices: await devicesOf(userId, [userId]) };
}

// Gives a person added after a status update was posted the update's key, sealed to their devices (lib/e2e/status-grant.ts).
// The first copy they get is the one they keep.
export async function grantStatusKey(statusId: string, userId: string, envelope: string): Promise<Result> {
  const actor = await requireUser();
  if (!actor) return failure("session.signInAgain");
  if (typeof statusId !== "string" || typeof userId !== "string" || typeof envelope !== "string") return failure("e2e.badKeys");
  return await grantStatusKeyEngine(actor, statusId, userId, envelope);
}

// Sends a group's key to a member who has none yet (lib/e2e/group.ts). The first copy they get is the one they keep.
export async function grantGroupKey(chatId: string, userId: string, keyEnvelope: string): Promise<Result> {
  const actor = await requireUser();
  if (!actor) return failure("session.signInAgain");
  if (typeof chatId !== "string" || typeof userId !== "string" || typeof keyEnvelope !== "string") return failure("e2e.badKeys");
  return await grantGroupKeyEngine(actor, chatId, userId, keyEnvelope);
}

// The people who can go on a broadcast list: your contacts, as the server counts them.
export async function broadcastContacts(): Promise<User[]> {
  const userId = await requireUser();
  if (!userId) return [];
  return await broadcastCandidates(userId);
}

// The group's invite link. An encrypted group's link (lib/e2e/group.ts) comes with its key sealed both ways (keys), and the browser
// keeps the link's own key in the link's fragment; the server gets neither.
export async function inviteLink(chatId: string, reset: boolean, keys?: { keyCipher: string; linkCipher: string }): Promise<Result<{ token: string; linkCipher?: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await inviteLinkFor(userId, chatId, reset, keys);
  if (!out.ok) return out;
  return { ok: true, token: out.token!, linkCipher: out.linkCipher };
}

// Joins with an invite link. In a group that approves new members, this sends the request instead (pending: true). `keyEnvelope` is the
// joiner's copy of an encrypted group's key, sealed to their own devices.
export async function joinInvite(token: string, keyEnvelope?: string): Promise<Result<{ chatId: string; pending: boolean }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await joinByInvite(userId, token, keyEnvelope);
  if (!out.ok) return out;
  return { ok: true, chatId: out.chatId!, pending: out.pending === true };
}

// The people waiting to join a group that approves new members. Admins only.
export async function joinRequests(chatId: string): Promise<Result<{ requests: { user: User; at: number }[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof chatId !== "string" || chatId.length > 100) return failure("chats.notMember");
  const out = await joinRequestsFor(userId, chatId);
  if (!out.ok) return out;
  return { ok: true, requests: out.requests ?? [] };
}

// An admin lets a waiting person in (approve), or turns them away.
// `keyEnvelope` is the group's key sealed to the waiting person's devices, when the admin's browser holds the key (lib/e2e/group.ts).
export async function decideJoinRequest(chatId: string, userId: string, approve: boolean, keyEnvelope?: string): Promise<Result> {
  const actor = await requireUser();
  if (!actor) return failure("session.signInAgain");
  if (typeof chatId !== "string" || typeof userId !== "string" || chatId.length > 100 || userId.length > 100) return failure("groups.requestGone");
  return await decideJoin(actor, chatId, userId, approve === true, typeof keyEnvelope === "string" ? keyEnvelope : undefined);
}

// Accept on a message request, or Stay on a group's safety card (lib/server/screening.ts). Delete, Block, Report and Exit
// group are the ordinary operations.
export async function decideChatScreen(chatId: string, kind: "request" | "group"): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof chatId !== "string" || chatId.length > 100 || (kind !== "request" && kind !== "group")) return failure("chats.notMember");
  return await decideScreen(userId, chatId, kind);
}

// A private community comes sealed (lib/e2e/group.ts, sealNewCommunity); one listed in Discover comes with its plain name.
export async function newCommunity(input: {
  name: string;
  description: string;
  hue: number;
  sealed?: { nameCipher: string; descriptionCipher: string; keyEnvelope: string; announcementId: string };
}): Promise<Result<{ communityId: string; announcementChatId: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allow("community", userId)) return failure("channels.tooMany");
  if (!input || typeof input.name !== "string" || typeof input.description !== "string" || typeof input.hue !== "number") return failure("community.nameMissing");
  const s = input.sealed;
  if (s !== undefined && (typeof s !== "object" || s === null || typeof s.nameCipher !== "string" || typeof s.descriptionCipher !== "string" || typeof s.keyEnvelope !== "string" || typeof s.announcementId !== "string")) {
    return failure("e2e.badEnvelope");
  }
  const out = await createCommunity(userId, input);
  if (!out.ok) return out;
  return { ok: true, communityId: out.communityId!, announcementChatId: out.announcementChatId! };
}

export async function joinCommunity(communityId: string, value: boolean): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await setCommunityMembership(userId, communityId, value);
}

export async function discoverCommunities() {
  const userId = await requireUser();
  if (!userId) return [];
  return await listCommunities(userId);
}

// A community's page: how many are in it, and its groups with their counts.
export async function communityDetails(communityId: string) {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await communityInfo(userId, typeof communityId === "string" ? communityId : "");
}

// A community's admins change its name and description, and add or take out groups.
export async function updateCommunity(communityId: string, patch: { name?: string; description?: string; nameCipher?: string; descriptionCipher?: string }): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await editCommunity(userId, communityId, patch ?? {});
}

export async function addCommunityGroup(communityId: string, chatId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await addGroupToCommunity(userId, communityId, chatId);
}

export async function removeCommunityGroup(communityId: string, chatId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await removeGroupFromCommunity(userId, communityId, chatId);
}

// The groups this person could add to the community: ones they are an admin of that are in no community yet.
export async function groupsToAdd(communityId: string): Promise<string[]> {
  const userId = await requireUser();
  if (!userId) return [];
  return await addableGroups(userId, communityId);
}

// The card of someone the Calls screen can call, as this account sees it. Calling them makes them a contact (startCall).
export async function callableUser(otherId: string): Promise<Result<{ user: User }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof otherId !== "string" || otherId.length > 100) return failure("calls.notOnParley");
  return await callableUserEngine(userId, otherId);
}

// A song's cover, for music on an update whose file carries none (status-music.tsx): looked up by its name in Apple's public
// music catalogue, from the server, so the person's device never asks Apple itself. Only the name goes; the result comes back
// as a small picture to keep in the update. Nothing when it isn't found, or the catalogue doesn't answer quickly.
export async function songArtwork(title: string, artist?: string): Promise<string | null> {
  const userId = await requireUser();
  if (!userId || typeof title !== "string") return null;
  const term = [title, typeof artist === "string" ? artist : ""].join(" ").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  if (term.length < 2) return null;
  try {
    const found = await fetch(`https://itunes.apple.com/search?media=music&entity=song&limit=1&term=${encodeURIComponent(term)}`, { signal: AbortSignal.timeout(4000), cache: "no-store" });
    if (!found.ok) return null;
    const body = (await found.json()) as { results?: { artworkUrl100?: string }[] };
    const art = body.results?.[0]?.artworkUrl100;
    if (typeof art !== "string" || !/^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//i.test(art)) return null;
    const image = await fetch(art.replace(/\/\d+x\d+bb\./, "/160x160bb."), { signal: AbortSignal.timeout(4000), cache: "no-store" });
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    const bytes = Buffer.from(await image.arrayBuffer());
    if (bytes.length > 45_000) return null;
    return `data:${type.startsWith("image/png") ? "image/png" : "image/jpeg"};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

// Someone's profile as this account sees it (a name mentioned on an update, say): what their privacy choices let it see, and
// whether they keep the rest to their contacts. Nothing for someone blocked either way.
// A profile photo opened large, for its owner's count (lib/server/photo-views.ts), and that count for the owner.
export async function photoOpened(ownerId: string): Promise<void> {
  const userId = await currentUserId();
  if (userId && typeof ownerId === "string" && ownerId.length < 80) await notePhotoView(userId, ownerId).catch(() => {});
}
export async function myPhotoViews(): Promise<{ count: number | null }> {
  const userId = await currentUserId();
  return userId ? photoViewCount(userId) : { count: 0 };
}

export async function profileOf(otherId: string): Promise<Result<{ user: User; private: boolean }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof otherId !== "string" || otherId.length > 100) return failure("calls.notOnParley");
  if ((await isBlocked(userId, otherId)) || (await isBlocked(otherId, userId))) return failure("calls.blocked");
  const found = await profileForAccount(userId, otherId);
  return found ? { ok: true, ...found } : failure("calls.notOnParley");
}

// The people who can be picked in Settings → Privacy → Status: this account's contacts, as the server counts them.
export async function statusContacts(): Promise<User[]> {
  const userId = await requireUser();
  if (!userId) return [];
  return await statusContactsFor(userId);
}

// Files in parts (lib/e2e/chunks.ts, lib/server/uploads.ts): the browser starts one with its size, sends each part with
// PUT /media/<id>/parts/<n> and finishes it here. A message can use the file once it is finished.
export async function startMedia(id: string, size: number, purpose?: "message"): Promise<Result<{ parts: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await startChunked(userId, id, size, purpose === "message" ? "message" : undefined);
}

// A message's file whose bytes have left the server (lib/server/file-supply.ts): the chat's devices are asked for it. "back"
// when it is whole on the server again already.
export async function askForFile(id: string, chatId: string): Promise<Result<{ back: boolean }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!takeTurn(`file-ask:${userId}`, 120, 60_000)) return failure("media.fileGone");
  return await askFile(userId, id, chatId);
}

// Files a device is about to let go to make room (lib/media-room.ts): only the ones named as held may go.
export async function holdFiles(items: { id: string; chatId: string }[]): Promise<{ held: string[]; gone: string[] }> {
  const userId = await requireUser();
  if (!userId || !Array.isArray(items) || !takeTurn(`file-hold:${userId}`, 60, 60_000)) return { held: [], gone: [] };
  return await holdAll(userId, items);
}

// The files people in this person's chats are waiting for, so this device sends back any it has.
export async function wantedFiles(): Promise<{ id: string; chatId: string }[]> {
  const userId = await requireUser();
  return userId ? await wantedFor(userId) : [];
}

export async function finishMedia(id: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await finishChunked(userId, id);
}

// GIFs are searched through /api/gifs (lib/server/giphy.ts), and a GIF sent in a chat is sealed and uploaded by the
// sender's browser like any video, so nothing about GIFs is a server action.

// ----- Calls -----

// Only for signed-in people (lib/server/ice.ts). A one-to-one call asks through its own route instead (app/api/call), so the
// ask doesn't wait behind other actions the page is sending.
export async function iceServers(): Promise<RTCIceServer[]> {
  const userId = await requireCaller();
  if (!userId) return [];
  return iceServersFor(userId);
}

// ----- Bump to share (lib/server/bump.ts) -----

// Starts listening for a minute. The phone plays the channel it is given, and hears the others.
export async function bumpListen(): Promise<Result<{ channel: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!allow("bump", userId)) return failure("channels.tooMany");
  return { ok: true, channel: await listenFor(userId) };
}

export async function bumpStop(): Promise<void> {
  const userId = await requireUser();
  if (userId) await stopListening(userId);
}

// What this phone hears right now, as channels. The server pairs two phones that hear each other.
export async function bumpReport(heard: number[]): Promise<void> {
  const userId = await requireUser();
  if (!userId || !allow("bump", userId) || !Array.isArray(heard) || heard.length > CHANNELS) return;
  await reportFrom(userId, heard);
}

// This phone felt a knock: touched against another listening phone (components/parley/bump-motion.ts).
export async function bumpKnock(): Promise<void> {
  const userId = await requireUser();
  if (!userId || !allow("bump", userId)) return;
  await knockFrom(userId);
}

// Moves this phone to another channel. Asked for when it has heard nothing: two phones on one channel can't hear each other.
export async function bumpRechannel(): Promise<Result<{ channel: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const channel = await rechannelFor(userId);
  return channel === null ? failure("bump.gone") : { ok: true, channel };
}

export async function bumpAccept(matchId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await acceptMatch(userId, matchId);
}

// `tab`: the browser tab the call is in, so the person's other tabs and devices can move it to themselves (moveCall).
export async function placeCall(otherId: string, media: CallMedia, tab?: string): Promise<Result<{ callId?: string; status?: "ringing" | "waiting" | "unavailable" | "busy" | "screen" }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (isGuestId(otherId)) return failure("calls.notOnParley");
  return await startCall(userId, otherId, media, tab);
}

// A screened call: why this person is calling, sealed to the devices of the person they're calling.
export async function screenReason(callId: string, cipher: string): Promise<Result<{ status?: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await screenReasonServer(userId, typeof callId === "string" ? callId : "", typeof cipher === "string" ? cipher : "");
  return out.ok ? { ok: true, status: out.status } : out;
}

// `answer`: the answer to the offer the caller sent while it rang, sealed for the caller (lib/call-signal.ts).
export async function answerCall(callId: string, accept: boolean, tab?: string, answer?: SealedSignal): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await respondCall(userId, callId, accept, tab, answer);
}

// Moves this person's side of a call to this tab (call transfer).
export async function moveCallHere(callId: string, tab: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await moveCall(userId, String(callId), tab);
}

export async function hangUp(callId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await endCall(userId, callId);
}

export async function signal(callId: string, payload: SealedSignal): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return relaySignal(userId, callId, payload);
}

// Group calls: anyone in a group can start one or join the one going on. `plain` is true for a browser that can't
// encrypt media through the media server, so its call (and everyone in it) connects directly instead.
// `ring`: the people picked to ring (Select people). Without it, everyone in the group rings.
// `tab`: the browser tab joining, so joining from another one moves the call there (call transfer).
// `kind: "voiceChat"` starts the group's voice chat, which rings nobody.
export async function startGroupCall(chatId: string, media: CallMedia, plain: boolean, ring?: string[], tab?: string, kind?: "voiceChat"): Promise<GroupStart> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await startGroup(userId, chatId, media, plain === true, ring, tab, kind);
}

export async function joinGroupCall(callId: string, plain: boolean, tab?: string): Promise<GroupJoin> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return await joinGroup(userId, callId, plain === true, tab);
}

export async function leaveGroupCall(callId: string): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return await leaveGroup(userId, callId);
}

// The media server for a group call or call-link room (lib/server/sfu.ts, via lib/server/calls.ts). A browser
// connects its send and receive transports, sends its tracks as producers, and receives everyone else's.
export async function groupMediaRoom(callId: string): Promise<Result<{ rtpCapabilities: unknown; producers: { producerId: string; userId: string; kind: string }[]; members: { userId: string; video: boolean; screen: boolean; muted: boolean }[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaRoom(userId, callId);
}

export async function groupMediaTransport(callId: string, direction: "send" | "recv"): Promise<Result<{ id: string; iceParameters: unknown; iceCandidates: unknown; dtlsParameters: unknown }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaTransport(userId, callId, direction === "send" ? "send" : "recv");
}

export async function groupMediaConnect(callId: string, direction: "send" | "recv", dtlsParameters: unknown): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaConnect(userId, callId, direction === "send" ? "send" : "recv", dtlsParameters);
}

// A fresh route for this person's send or receive transport in a group call (the network under them changed).
export async function groupMediaRestartIce(callId: string, direction: "send" | "recv"): Promise<Result<{ iceParameters: unknown }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaRestartIce(userId, callId, direction === "send" ? "send" : "recv");
}

export async function groupMediaProduce(callId: string, track: "audio" | "video", rtpParameters: unknown): Promise<Result<{ id: string }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaProduce(userId, callId, track === "video" ? "video" : "audio", rtpParameters);
}

// Receives several of the call's producers in one request (the browser asks for them together). Each entry is null if
// that one can't be received.
export async function groupMediaConsume(callId: string, producerIds: string[], rtpCapabilities: unknown): Promise<Result<{ consumers: ({ id: string; producerId: string; kind: string; rtpParameters: unknown } | null)[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaConsume(userId, callId, Array.isArray(producerIds) ? producerIds.filter((id) => typeof id === "string") : [], rtpCapabilities);
}

// Chooses the simulcast layer (0 smallest, 2 largest) of one video the call sends this person, by its consumer id.
export async function groupMediaLayer(callId: string, consumerId: string, layer: number): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return mediaLayer(userId, callId, String(consumerId), Number(layer));
}

export async function groupState(callId: string, video: boolean, screen: boolean, muted: boolean): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return setGroupState(userId, callId, video === true, screen === true, muted === true);
}

// Before sharing the screen in a call: who in it wasn't this person's contact before the call began, by name, so the screen
// can warn first (lib/server/calls.ts). Works for a one-to-one call and a group or call link's call.
export async function screenShareCheck(callId: string): Promise<Result<{ names: string[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  if (typeof callId !== "string" || callId.length > 100) return failure("calls.ended");
  return screenShareRisk(userId, callId);
}

// Rings someone in the group who isn't in its call yet, from inside the call.
export async function groupRing(callId: string, otherId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return ringGroupMember(userId, callId, String(otherId));
}

// Passes a sealed media key to each of these people in the group call or call-link room (lib/call-keys.ts).
export async function groupKey(callId: string, to: string[], cipher: string): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return relayGroupKey(userId, callId, Array.isArray(to) ? to : [], cipher);
}

// Passes a sealed WebRTC offer or answer to one person in a mesh group call (lib/server/calls.ts groupSignal).
export async function groupSignal(callId: string, to: string, cipher: string): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return relayGroupSignal(userId, callId, typeof to === "string" ? to : "", typeof cipher === "string" ? cipher : "");
}

// ----- Call links (lib/server/call-links.ts and the room in lib/server/calls.ts) -----

// `approval`: "Require approval to join", so people who open the link wait until this person lets them in.
// `until`: a link for an event lasts until a few hours after it ends instead of a day.
// `plan`: how long it works when picked (`expiresAt`: a week from now, or a date), and the time of its call (`startsAt`).
export async function newCallLink(
  media: CallMedia,
  approval = false,
  until?: number,
  plan?: { expiresAt?: number; startsAt?: number },
): Promise<Result<{ linkId: string; token: string; expiresAt: number; media: CallMedia; startsAt?: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const picked = plan && typeof plan === "object" ? { expiresAt: plan.expiresAt, startsAt: plan.startsAt } : undefined;
  return await createLink(userId, media, approval === true, typeof until === "number" ? until : undefined, picked);
}

// The page behind a link, before joining.
export async function peekCallLink(token: string): Promise<CallLinkPreview> {
  const userId = await requireUser();
  // Signed out (or a guest): what a guest may see before joining.
  if (!userId) return await callLinkPreviewForGuest(typeof token === "string" ? token : "");
  return await callLinkPreview(userId, token);
}

// Joins a call link's call without an account, as WhatsApp's guest calls do: a short-lived guest account with the name
// typed, signed in on this browser (lib/server/guests.ts). The guest then waits for the link's maker to let them in.
export async function joinAsGuest(token: string, name: string, botToken?: string): Promise<Result<{ linkId: string }>> {
  if (await currentUserId()) return failure("calls.guestSignedIn");
  const who = guestName(name);
  if (!who) return failure("calls.guestName");
  // As many guests from one address as accounts, so the form can't be used to make guests in bulk.
  const address = clientAddress(await headers());
  if (!(await admitSignUp(address))) return failure("auth.tooManyAttempts", { count: 60 });
  const bot = await checkBot(botToken, address);
  if (bot === "failed" || bot === "unreachable") return failure("auth.botCheck");
  const row = await linkForGuest(typeof token === "string" ? token : "");
  if (!row.ok) return row;
  const id = await createGuest(who, row.link);
  await startSession(id);
  return { ok: true, linkId: row.link.id };
}

// Writes to a contact link's owner without an account (Message without an account on /add/<token>): a guest account with the
// name typed, signed in on this browser, with one chat, which reaches the owner as a message request (lib/server/guests.ts).
export async function startGuestChat(token: string, name: string, botToken?: string): Promise<Result<{ chatId: string }>> {
  if (await currentUserId()) return failure("calls.guestSignedIn");
  const who = guestName(name);
  if (!who) return failure("calls.guestName");
  const address = clientAddress(await headers());
  if (!(await admitSignUp(address))) return failure("auth.tooManyAttempts", { count: 60 });
  const bot = await checkBot(botToken, address);
  if (bot === "failed" || bot === "unreachable") return failure("auth.botCheck");
  const opened = await openGuestChat(typeof token === "string" ? token : "", who);
  if (!opened.ok) return opened;
  await startSession(opened.guestId);
  return { ok: true, chatId: opened.chatId };
}

// A guest is done with the call: their account goes, and so does this browser's sign-in.
export async function leaveAsGuest(): Promise<Result> {
  const id = await currentUserId();
  if (!id || !isGuestId(id)) return { ok: true };
  await guestLeaving(id);
  await deleteGuest(id);
  (await cookies()).delete(SESSION_COOKIE);
  return { ok: true };
}

// Opening a link that works lets this person into its room from then on, while the link works.
export async function openCallLink(token: string): Promise<Result<{ linkId: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const key = `calllink:${userId}`;
  // The limit is checked, the link opened and a refusal counted as one write, so a burst of tries can't all get past the limit together.
  return tx<Result<{ linkId: string }>>(async () => {
    if (!(await attemptAllowed(key, 30))) return failure("auth.tooManyAttempts", { count: ATTEMPT_WINDOW_MINUTES });
    const out = await openLink(userId, typeof token === "string" ? token : "");
    if (!out.ok) await recordAttempt(key);
    return out;
  });
}

// Adds people to a one-to-one call: it moves to a room of its own, and they're rung.
export async function addToCall(callId: string, userIds: string[]): Promise<Result<{ linkId: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await addToCallServer(userId, typeof callId === "string" ? callId : "", userIds);
}

export async function joinCallLink(linkId: string, plain: boolean, tab?: string): Promise<GroupJoin> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return await joinLinkRoom(userId, typeof linkId === "string" ? linkId : "", plain === true, tab);
}

// A call link's waiting room: its maker lets someone in or turns them away, or someone waiting gives up.
export async function answerJoinRequest(linkId: string, userId: string, allow: boolean): Promise<Result> {
  const actor = await requireUser();
  if (!actor) return failure("session.signInAgain");
  return await answerRequestServer(actor, typeof linkId === "string" ? linkId : "", typeof userId === "string" ? userId : "", allow === true);
}

export async function cancelJoinRequest(linkId: string): Promise<Result> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  return await cancelRequestServer(userId, typeof linkId === "string" ? linkId : "");
}

export async function setLinkApproval(linkId: string, on: boolean): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await setApprovalServer(userId, typeof linkId === "string" ? linkId : "", on === true);
}

// The link's maker lets everyone waiting in at once.
export async function admitAllWaiting(linkId: string): Promise<Result<{ admitted: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await admitAllServer(userId, typeof linkId === "string" ? linkId : "");
}

// The link's maker locks its room (nobody new comes in) or unlocks it.
export async function lockCallRoom(linkId: string, on: boolean): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await lockRoomServer(userId, typeof linkId === "string" ? linkId : "", on === true);
}

// The link's maker takes someone out of its call (and with `block`, blocks them too).
export async function removeFromCall(callId: string, userId: string, block: boolean): Promise<Result> {
  const actor = await requireUser();
  if (!actor) return failure("session.signInAgain");
  return await removeFromCallServer(actor, typeof callId === "string" ? callId : "", typeof userId === "string" ? userId : "", block === true);
}

export async function revokeCallLink(linkId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await revokeLink(userId, typeof linkId === "string" ? linkId : "");
}

// Web Push: the public key a browser subscribes with, then this device's subscription.
export async function pushPublicKey(): Promise<string | null> {
  if (!(await requireUser())) return null;
  return await vapidPublicKey();
}

export async function savePushSubscription(sub: PushSubscriptionInput): Promise<Result> {
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return failure("session.signInAgain");
  if (!(await saveSubscription(session.userId, session.sessionId, sub))) return failure("push.failed");
  return { ok: true };
}

export async function removePushSubscription(endpoint: string): Promise<Result> {
  const userId = await requireUser();
  if (userId) await deleteSubscription(userId, endpoint);
  return { ok: true };
}

// Whether the active account gets this browser's alerts. With more than one account here the browser's subscription can be
// another account's (components/parley/push.ts).
export async function hasPushSubscription(endpoint: string): Promise<boolean> {
  const userId = await requireUser();
  return !!userId && typeof endpoint === "string" && (await hasSubscription(userId, endpoint));
}

// Native apps (Capacitor): this app install's push token, for alerts while the app is closed (lib/server/native-push.ts).
// `sealKey`: the install's own key (32 bytes, base64), which the words of its alerts are sealed with on their way through Google
// or Apple (lib/server/native-push.ts).
export async function registerNativePush(platform: string, token: string, sealKey?: string, level?: number): Promise<Result> {
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return failure("session.signInAgain");
  if (!(await saveNativeToken(session.userId, session.sessionId, typeof platform === "string" ? platform : "", typeof token === "string" ? token : "", typeof sealKey === "string" ? sealKey : null, typeof level === "number" ? level : null))) {
    return failure("push.failed");
  }
  return { ok: true };
}

// Whether this browser is signed in. An active session that has ended gives way to another account signed in here first.
export async function accountStatus(): Promise<{ signedIn: boolean; handle: string | null }> {
  await settleActive();
  const userId = await requireUser();
  const row = userId ? await userRow(userId) : undefined;
  return { signedIn: !!row, handle: row?.handle ?? null };
}

// ----- Meet people -----

// Places matching what someone typed, for the setup step and Settings. The typed text is looked up and dropped.
export async function findPlace(query: string): Promise<Result<{ places: Place[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (query.trim().length < 2) return { ok: true, places: [] };
  if (!lookupAllowed(userId)) return failure("meet.lookupLimit");
  try {
    return { ok: true, places: await searchPlaces(query, await requestLanguage()) };
  } catch {
    return failure("meet.placeFailed");
  }
}

// The neighbourhood for a spot the browser found. The browser rounds the spot to 0.01 degrees before it sends it (see the callers),
// and the point is rounded again before it is looked up or kept (lib/server/geo.ts).
export async function placeAtSpot(lat: number, lng: number): Promise<Result<{ place: Place | null }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return failure("meet.placeFailed");
  if (!lookupAllowed(userId)) return failure("meet.lookupLimit");
  try {
    return { ok: true, place: await placeAt(roundCoord(lat), roundCoord(lng), await requestLanguage()) };
  } catch {
    return failure("meet.placeFailed");
  }
}

// Places for a live share's destination ("Until I arrive"), when there is no Maps key for Google's own search. The typed
// text is looked up and dropped; the place picked is sealed in the share by the browser and never comes back here. `near`
// arrives rounded to 0.1 degrees (about 10 km) and is rounded again here, so nearby places come first and no closer
// position is sent.
export async function findDestination(query: string, near?: { lat: number; lng: number } | null): Promise<Result<{ places: (Place & { detail: string })[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof query !== "string" || query.trim().length < 2) return { ok: true, places: [] };
  if (!lookupAllowed(userId)) return failure("meet.lookupLimit");
  const rough = (n: number) => Math.round(n * 10) / 10;
  const area = near && Number.isFinite(near.lat) && Number.isFinite(near.lng) && Math.abs(near.lat) <= 90 && Math.abs(near.lng) <= 180 ? { lat: rough(near.lat), lng: rough(near.lng) } : null;
  try {
    return { ok: true, places: await searchDestinations(query, await requestLanguage(), area) };
  } catch {
    return failure("meet.placeFailed");
  }
}

// Places for where a plan is (plan-place.tsx): what was typed is looked up and dropped. The place picked is sealed in the
// plan by the app, and never comes back here.
export async function findVenue(query: string): Promise<Result<{ places: Venue[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof query !== "string" || query.trim().length < 2) return { ok: true, places: [] };
  if (!lookupAllowed(userId)) return failure("meet.lookupLimit");
  try {
    return { ok: true, places: await searchVenues(query, await requestLanguage()) };
  } catch {
    return failure("meet.placeFailed");
  }
}

// A place named in a message, tapped to see whether it's open and how far it is (place-card.tsx). The name and the browser's
// rough point (about a kilometre) are looked up and dropped.
export async function lookUpPlace(name: string, near: { lat: number; lng: number } | null): Promise<Result<{ place: PlaceCard | null }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof name !== "string" || name.trim().length < 2) return { ok: true, place: null };
  const point = near && Number.isFinite(near.lat) && Number.isFinite(near.lng) && Math.abs(near.lat) <= 90 && Math.abs(near.lng) <= 180 ? { lat: Math.round(near.lat * 100) / 100, lng: Math.round(near.lng * 100) / 100 } : null;
  if (!lookupAllowed(userId)) return failure("meet.lookupLimit");
  try {
    return { ok: true, place: await placeCard(name, point) };
  } catch {
    return failure("meet.placeFailed");
  }
}

// The map tiles around a place picked for a plan, for its maker's app to draw the plan's small map from (plan-map.ts).
// The point is the one the search above handed out; it is used for this and dropped.
export async function placeMap(lat: number, lng: number, wide?: boolean): Promise<Result<{ map: MapTiles }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85 || Math.abs(lng) > 180) return failure("meet.placeFailed");
  if (!lookupAllowed(userId)) return failure("meet.lookupLimit");
  const map = await mapTiles(lat, lng, wide ? 12 : 17);
  return map ? { ok: true, map } : failure("meet.placeFailed");
}

export async function meetPeople(scope: Scope, interest?: string): Promise<PersonCard[]> {
  const userId = await requireUser();
  if (!userId) return [];
  return await suggestionsFor(userId, scope, interest);
}

export async function meetRequests(): Promise<{ incoming: PersonCard[]; outgoing: PersonCard[] }> {
  const userId = await requireUser();
  if (!userId) return { incoming: [], outgoing: [] };
  return await requestsFor(userId);
}

// How many people are waiting for the viewer's answer: the People tab's badge.
export async function meetIncomingCount(): Promise<number> {
  const userId = await requireUser();
  if (!userId) return 0;
  return await incomingCount(userId);
}

export async function askToTalk(toId: string, note: string): Promise<Result<{ requestId: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await sendRequest(userId, toId, note);
  if (!out.ok) return out;
  return { ok: true, requestId: out.requestId };
}

export async function answerAsk(requestId: string, action: "accept" | "decline" | "block"): Promise<Result<{ chatId: string | null }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await answerRequest(userId, requestId, action);
  if (!out.ok) return out;
  return { ok: true, chatId: out.chatId };
}

export async function takeBackAsk(requestId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await cancelRequest(userId, requestId);
}

export async function notNowPerson(otherId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await hideSuggestion(userId, otherId);
}

// One message in the reader's language. Only people in the chat can ask, and only for messages they can see.
export async function translateMessage(chatId: string, messageId: string, target: string, text?: string): Promise<Result<{ translated: Translated }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await translateFor(userId, chatId, messageId, target, typeof text === "string" ? text : undefined);
  if (!out.ok) return out;
  return { ok: true, translated: out.translated };
}

// Whether this server can translate at all, so a reader whose device can't is not asked about sending words to a server
// that would only refuse them.
export async function serverTranslationOn(): Promise<boolean> {
  const userId = await requireUser();
  return !!userId && translationOffered();
}

// ----- End-to-end encryption (lib/server/e2e.ts; the browser side is lib/e2e/client.ts) -----

// Sets up this browser's device. Its public keys and one-time keys only; the private keys never leave the browser.
export async function e2eRegisterDevice(input: DeviceRegistration): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  const out = await registerDevice(session.userId, session.sessionId, input);
  return out.ok ? { ok: true } : failure(out.code);
}

// Adds one-time keys for this browser. Returns how many are still unclaimed.
export async function e2eAddKeys(keys: PublicKeyInput[]): Promise<Result<{ unclaimed: number }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  const out = await addKeys(session.userId, session.sessionId, keys);
  return out.ok ? { ok: true, unclaimed: out.unclaimed ?? 0 } : failure(out.code);
}

// How many one-time keys this browser's device still has, or null when it has no device yet.
export async function e2eUnclaimed(): Promise<number | null> {
  const session = await currentSession();
  return session ? await unclaimedFor(session.sessionId) : null;
}

// The devices of the given people, for those this person may reach.
export async function e2eDevices(userIds: string[]): Promise<Result<{ devices: DeviceInfo[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  if (!Array.isArray(userIds) || userIds.length > 500) return failure("e2e.badKeys");
  return { ok: true, devices: await devicesOf(userId, userIds.filter((x) => typeof x === "string")) };
}

// The devices a status update is sealed to: this person's own, and those of everyone who may see it now, by its circle: their
// status privacy ("rule"), their close friends ("close"), or a group or channel they may post to ("group:<id>", "channel:<id>").
// A group or channel update goes to no more than MAX_SCOPE_DEVICES devices. Read-only.
export async function statusAudienceDevices(circle: string = "rule"): Promise<Result<{ devices: DeviceInfo[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const parsed = parseCircle(circle);
  if (!parsed) return failure("status.cantShare");
  const scope = scopeOf(parsed);
  if (scope && !(await mayPostTo(userId, scope.kind, scope.id))) return failure("status.cantShare");
  const devices = await audienceDevicesOf(userId, parsed);
  if (scope && devices.length > MAX_SCOPE_DEVICES) return failure("status.audienceTooLarge");
  return { ok: true, devices };
}

// One key per device, to start a session with it.
export async function e2eClaim(deviceIds: string[], group: { chatId: string | null } | null = null): Promise<Result<{ claims: KeyClaim[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  if (!allow("keys", userId)) return failure("channels.tooMany");
  if (!Array.isArray(deviceIds) || deviceIds.length > 1000) return failure("e2e.badKeys");
  if (group !== null && !(group && (group.chatId === null || typeof group.chatId === "string"))) return failure("e2e.badKeys");
  const out = await claimKeys(userId, deviceIds.filter((x) => typeof x === "string"), group);
  return out.ok ? { ok: true, claims: out.claims } : failure(out.code);
}

// The post-quantum keys of some devices, to seal to them (lib/e2e/pq.ts). Allowed where a one-time key could be claimed.
export async function e2eKemKeys(deviceIds: string[], group: { chatId: string | null } | null = null): Promise<Result<{ keys: KemKey[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  if (!Array.isArray(deviceIds) || deviceIds.length > 1000) return failure("e2e.badKeys");
  if (group !== null && !(group && (group.chatId === null || typeof group.chatId === "string"))) return failure("e2e.badKeys");
  const out = await kemKeysOf(userId, deviceIds.filter((x) => typeof x === "string"), group);
  return out.ok ? { ok: true, keys: out.keys } : failure(out.code);
}

// Both at once, for a first message (bug 5): one-time keys for the devices a session starts with, and the post-quantum keys of
// those a new epoch starts with. One trip to the server instead of two in a row (the browser runs actions one at a time).
export async function e2eClaimAndKem(claimIds: string[], kemIds: string[], group: { chatId: string | null } | null = null): Promise<Result<{ claims: KeyClaim[]; keys: KemKey[] }>> {
  const userId = await requireCaller();
  if (!userId) return failure("session.signInAgain");
  if (!allow("keys", userId)) return failure("channels.tooMany");
  if (!Array.isArray(claimIds) || !Array.isArray(kemIds) || claimIds.length > 1000 || kemIds.length > 1000) return failure("e2e.badKeys");
  if (group !== null && !(group && (group.chatId === null || typeof group.chatId === "string"))) return failure("e2e.badKeys");
  const kem = kemIds.length ? await kemKeysOf(userId, kemIds.filter((x) => typeof x === "string"), group) : { ok: true as const, keys: [] as KemKey[] };
  if (!kem.ok) return failure(kem.code);
  const claimed = claimIds.length ? await claimKeys(userId, claimIds.filter((x) => typeof x === "string"), group) : { ok: true as const, claims: [] as KeyClaim[] };
  if (!claimed.ok) return failure(claimed.code);
  return { ok: true, claims: claimed.claims, keys: kem.keys };
}

// Replaces this browser's device's post-quantum key with a new one it has signed.
export async function e2eRotateKem(kem: PublicKeyInput): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  const out = await rotateKem(session.userId, session.sessionId, kem);
  return out.ok ? { ok: true } : failure(out.code);
}

// ----- Sender keys for groups (lib/server/sender-keys.ts; the browser side is lib/e2e/sender-keys.ts) -----

// Before sealing on a group session: whether to start a new one, and the member devices it still has to be given to.
export async function groupSendTargets(chatId: string, sessionId: string | null): Promise<Result<{ rotate: boolean; missing: DeviceInfo[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await sendTargets(userId, chatId, sessionId);
  return out.ok ? { ok: true, rotate: out.rotate, missing: out.missing } : out;
}

// Gives this device's group session to some member devices: one Olm entry for each, by device id.
export async function shareGroupKeys(chatId: string, sessionId: string, device: string, entries: Record<string, EnvelopeEntry>): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await shareSession(userId, { chatId, sessionId, device, entries });
}

// The group session keys waiting for this browser's device, a page at a time.
export async function fetchGroupKeys(): Promise<Result<{ keys: GroupKeyRow[] }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return { ok: true, keys: await pendingKeys(session.userId, session.sessionId) };
}

// This device has taken these sessions' keys: they are deleted from the server.
export async function ackGroupKeys(sessionIds: string[]): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await ackKeys(session.userId, session.sessionId, sessionIds);
}

// This browser has opened these messages and kept what they said: its entry comes out of each of the person's copies on the
// server (lib/server/envelopes.ts, stripOpened), and a copy every device has opened is cleared.
export async function envelopesOpened(ids: string[]): Promise<Result<{ cleared: number }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  if (!Array.isArray(ids)) return failure("e2e.badKeys");
  const want = ids.filter((id): id is string => typeof id === "string" && id.length > 0 && id.length <= 100).slice(0, STRIP_MAX);
  return { ok: true, cleared: await stripOpenedBy(session.userId, session.sessionId, want) };
}

// ----- Earlier messages for a new device (lib/server/history.ts; the browser side is lib/e2e/history.ts) -----

// On a new device, once its keys are registered: asks the account's other devices for the messages from before it.
// `again`: asked for by the person (Ask again in a chat), so the other devices are asked afresh.
// `since`: how far back to bring them (ms since 1970); 0 or none for everything.
export async function requestHistory(again = false, since = 0, chats: string[] = []): Promise<Result<{ requested: boolean; id: string | null; from: string }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  const out = await requestEarlier(session.userId, session.sessionId, again === true, typeof since === "number" && Number.isFinite(since) ? since : 0, chats);
  return out.ok ? { ok: true, requested: out.requested, id: out.id ?? null, from: out.from ?? "" } : out;
}

// On a new device, before it offers to bring the earlier messages: whether another device of the account could share them.
export async function earlierSource(): Promise<Result<{ other: boolean; from: string }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await earlierSourceOf(session.userId, session.sessionId);
}

// On a device that approved a request: how far back the device that asked wants its messages (0 for everything).
export async function historyRequestSince(requestId: string): Promise<number> {
  const session = await currentSession();
  if (!session || typeof requestId !== "string") return 0;
  const row = await one<{ since: number }>("SELECT since FROM history_requests WHERE id = ? AND user_id = ?", [requestId, session.userId]);
  return row ? Number(row.since) : 0;
}

// The same, with the chats it picked (none: all of them).
export async function historyRequestScope(requestId: string): Promise<{ since: number; chats: string[] }> {
  const session = await currentSession();
  if (!session || typeof requestId !== "string") return { since: 0, chats: [] };
  const row = await one<{ since: number; chats: string | null }>("SELECT since, chats FROM history_requests WHERE id = ? AND user_id = ?", [requestId, session.userId]);
  return { since: row ? Number(row.since) : 0, chats: row?.chats ? (JSON.parse(row.chats) as string[]) : [] };
}

// On a device that approved a request: one sealed batch of earlier messages, for the device that asked.
export async function sendHistoryBatch(requestId: string, cipher: string, seq: number, last: boolean, total = 0): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await relayBatch(session.userId, session.sessionId, requestId, cipher, seq, last, total);
}

// On the new device: the batches waiting for it, oldest request first.
export async function fetchHistoryBatches(): Promise<Result<{ batches: { requestId: string; seq: number; cipher: string }[] }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return { ok: true, batches: await batchesFor(session.userId, session.sessionId) };
}

// On the new device, once a batch is stored: deletes it here.
// Asking again for a message this browser can't read; the sender's device answers (lib/server/resend.ts).
export async function askAgain(messageId: string): Promise<Result<{ id: string }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await requestResend(session.userId, session.sessionId, messageId);
}

export async function answerAgain(id: string, cipher: string): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await relayResend(session.userId, session.sessionId, id, cipher);
}

export async function fetchResend(id: string): Promise<Result<{ messageId: string; sender: string; cipher: string }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await fetchResendFor(session.userId, session.sessionId, id);
}

export async function ackHistoryBatch(requestId: string, seq: number): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return await ackBatch(session.userId, session.sessionId, requestId, seq);
}

// Scheduled messages (text only). The browser seals the text and books it; the server sends it at the set time.
export async function scheduleMessage(op: Op, sendAt: number): Promise<Result<{ id?: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await scheduleSend(userId, op, sendAt);
}

export async function listScheduled(chatId: string): Promise<Result<{ scheduled: Scheduled[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return { ok: true, scheduled: await scheduledFor(userId, chatId) };
}

export async function cancelScheduledMessage(id: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await cancelScheduled(userId, id);
}

export async function sendScheduledMessageNow(id: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await sendScheduledNow(userId, id);
}

// Repeating messages (lib/repeat.ts): the browser seals the first few times, and seals more as they go (repeat-send.ts).
export async function scheduleRepeating(items: { op: Op; sendAt: number }[], repeat: string, anchor: number): Promise<Result<{ series: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await scheduleSeries(userId, items, repeat, anchor);
}

export async function extendRepeating(seriesId: string, items: { op: Op; sendAt: number }[]): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await extendSeries(userId, String(seriesId), items);
}

export async function listRepeating(): Promise<Result<{ series: Series[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return { ok: true, series: await seriesOf(userId) };
}

export async function stopRepeating(seriesId: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await stopSeries(userId, String(seriesId));
}

// Status updates booked for later (lib/server/scheduled-statuses.ts). The browser seals the update as it books it; the server
// shares it at the set time. `notes`: the scheduled messages to the people it mentions, which go with it.
export async function scheduleStatusUpdate(status: Status, sendAt: number, notes: string[] = []): Promise<Result<{ id?: string }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await scheduleStatus(userId, status, sendAt, notes);
}

export async function listScheduledStatuses(): Promise<Result<{ scheduled: ScheduledStatus[] }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return { ok: true, scheduled: await scheduledStatusesOf(userId) };
}

export async function rescheduleStatusUpdate(id: string, sendAt: number): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await rescheduleStatus(userId, id, sendAt);
}

export async function cancelScheduledStatusUpdate(id: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await cancelScheduledStatus(userId, id);
}

export async function shareScheduledStatusNow(id: string): Promise<Result> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  return await shareScheduledNow(userId, id);
}

// "Share recent messages" when adding people to a group: the sealed share from the browser of whoever added them
// (lib/e2e/member-share.ts), relayed to the new members' devices without being read (lib/server/member-share.ts).
export async function shareGroupHistory(input: { chatId: string; to: string[]; ids: string[]; key: string; batch: string }): Promise<Result<{ shared: number }>> {
  const userId = await requireUser();
  if (!userId) return failure("session.signInAgain");
  const out = await shareRecentHistory(userId, input);
  return out.ok ? { ok: true, shared: out.shared ?? 0 } : out;
}

// On a new member's device: the shares waiting for it, and saying one has been taken.
export async function groupShares(): Promise<Result<{ shares: ShareForDevice[] }>> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  return { ok: true, shares: await sharesFor(session.userId, session.sessionId) };
}

export async function ackGroupShare(shareId: string): Promise<Result> {
  const session = await currentSession();
  if (!session) return failure("session.signInAgain");
  await ackShare(session.userId, session.sessionId, shareId);
  return { ok: true };
}
