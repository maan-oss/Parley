import type { Chat, Id, User } from "./types";

// What the person keeps about someone they know (WhatsApp's "Edit contact"): a name of their own for them, and a number, an
// email address, a home address and a note. Only the person's own devices read it: the whole set is sealed under the account's
// vault key (lib/e2e/own.ts) and the server keeps the sealed copy alone (settings.contactsCipher), so nobody else, Parley
// included, can see who someone is to them or where they live. A card never changes who the other person is on Parley: their
// own name stays on their profile, and a number here is never used to find or reach anyone.
export interface ContactCard {
  nickname?: string;
  phone?: string;
  email?: string;
  address?: string;
  note?: string;
  // A photo of the person's own for them: an encrypted file's path, with its key and type (filled in as the set is sealed,
  // lib/e2e/own.ts). The server keeps a file it can't open.
  photo?: string;
  k?: string;
  t?: string;
  // When it was last changed here (ms).
  at?: number;
}

export type ContactCards = Record<Id, ContactCard>;

export const CARD_LIMITS = { nickname: 40, phone: 32, email: 120, address: 240, note: 500 } as const;
export const MAX_CARDS = 2000;
// The sealed set as the server keeps it: at most this many characters (a thousand full cards, and many more short ones).
export const CONTACTS_CIPHER_MAX = 1_000_000;

const PHONE = /^[+0-9 ()\-.]{3,32}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,100}\.[^\s@]{2,24}$/;

// Words as they are kept: one line (a note keeps its lines), no control characters, cut to the field's length.
function clean(value: unknown, max: number, lines = false): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = value
    .replace(lines ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, lines ? "" : " ")
    .replace(/[‪-‮⁦-⁩]/g, "")
    .trim()
    .slice(0, max);
  return v || undefined;
}

// A card as it is kept: only the fields with something in them, each checked. A number or an email that doesn't look like one
// is left out rather than kept wrong. Nothing left: no card.
export function cleanCard(raw: unknown): ContactCard | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const out: ContactCard = {};
  const nickname = clean(r.nickname, CARD_LIMITS.nickname);
  if (nickname) out.nickname = nickname;
  const phone = clean(r.phone, CARD_LIMITS.phone);
  if (phone && PHONE.test(phone)) out.phone = phone;
  const email = clean(r.email, CARD_LIMITS.email);
  if (email && EMAIL.test(email)) out.email = email.toLowerCase();
  const address = clean(r.address, CARD_LIMITS.address, true);
  if (address) out.address = address;
  const note = clean(r.note, CARD_LIMITS.note, true);
  if (note) out.note = note;
  if (typeof r.photo === "string" && /^\/media\/[A-Za-z0-9_-]{8,64}$/.test(r.photo)) {
    out.photo = r.photo;
    if (typeof r.k === "string" && r.k.length <= 100 && typeof r.t === "string" && r.t.startsWith("image/") && r.t.length <= 40) {
      out.k = r.k;
      out.t = r.t;
    }
  }
  if (!Object.keys(out).length) return null;
  if (typeof r.at === "number" && Number.isFinite(r.at)) out.at = Math.round(r.at);
  return out;
}

// The whole set, cleaned: ids that look like ids, cards with something in them, at most MAX_CARDS (the newest kept).
export function cleanCards(raw: unknown): ContactCards {
  if (!raw || typeof raw !== "object") return {};
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter(([id]) => /^[A-Za-z0-9_-]{1,64}$/.test(id))
    .map(([id, c]) => [id, cleanCard(c)] as const)
    .filter((e): e is readonly [string, ContactCard] => e[1] !== null)
    .sort((a, b) => (b[1].at ?? 0) - (a[1].at ?? 0))
    .slice(0, MAX_CARDS);
  return Object.fromEntries(entries);
}

// Someone kept who isn't on Parley (yet): the card has an id of its own, and no account behind it (ContactCards.kt).
export const isOutside = (id: string) => id.startsWith("c-");
export const newOutsideId = () => `c-${crypto.randomUUID().slice(0, 18)}`;

// Whether a number someone typed is a valid one to keep.
export const phoneOk = (v: string) => !v.trim() || PHONE.test(v.trim());
export const emailOk = (v: string) => !v.trim() || EMAIL.test(v.trim());

// The app as the person sees it: someone they gave a name of their own shows by it, in their chat and everywhere else, with
// their own name kept beside it (profileName) for their profile, and by the photo chosen for them (theirs: profilePhoto). The
// same state back when there are none to show.
export function withCards<S extends { users: Record<Id, User>; chats: Chat[]; me: { id: Id }; settings: { contactCards?: ContactCards } }>(state: S): S {
  const cards = state.settings.contactCards;
  if (!cards) return state;
  const named = Object.entries(cards).filter(([id, c]) => (c.nickname || c.photo) && state.users[id] && id !== state.me.id);
  if (!named.length) return state;
  const users = { ...state.users };
  const shown = new Map<Id, ContactCard>();
  for (const [id, c] of named) {
    const u = users[id];
    shown.set(id, c);
    users[id] = {
      ...u,
      ...(c.nickname ? { name: c.nickname, profileName: u.profileName ?? u.name } : {}),
      ...(c.photo ? { photo: c.photo, profilePhoto: u.profilePhoto ?? u.photo } : {}),
    };
  }
  const chats = state.chats.map((chat) => {
    if (chat.kind !== "direct") return chat;
    const other = chat.memberIds.find((m) => m !== state.me.id);
    const card = other ? shown.get(other) : undefined;
    return card ? { ...chat, ...(card.nickname ? { name: card.nickname } : {}), ...(card.photo ? { photo: card.photo } : {}) } : chat;
  });
  return { ...state, users, chats };
}
