import { randomUUID } from "node:crypto";
import { all, one, run } from "./pg";
import { removeMedia } from "./uploads";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import {
  ADDRESS_MAX,
  DESCRIPTION_MAX,
  ITEM_DESCRIPTION_MAX,
  ITEM_NAME_MAX,
  ITEM_PHOTOS,
  LINK_MAX,
  MAX_ITEMS,
  NOTE_MAX,
  PRICE_MAX,
  BUSINESS_ID,
  WEBSITE_MAX,
  cleanEmail,
  cleanHours,
  cleanText,
  cleanUrl,
  isCategory,
  isCurrency,
  type BusinessCard,
  type BusinessHours,
  type BusinessPatch,
  type BusinessProfile,
  type CatalogueItem,
} from "../business";

// Business accounts on the server: the public profile and the catalogue (lib/business.ts has the shapes and the rules, and
// lib/server/db.ts the tables). Nothing here touches a chat: the greeting and the away note are shown by each customer's own
// app from the profile, so the server never writes into a sealed conversation. Every function takes the actor's id, and the
// caller has made sure there is one.

export type Result<T extends object = object> = ({ ok: true } & T) | Failure;

interface ProfileRow {
  user_id: string;
  enabled: boolean;
  category: string;
  description: string;
  address: string;
  website: string;
  email: string;
  hours: string | null;
  greeting: string;
  greeting_on: boolean;
  away: string;
  away_on: boolean;
  away_now: boolean;
}

interface ItemRow {
  id: string;
  owner_id: string;
  name: string;
  price: number | null;
  currency: string;
  description: string;
  photos: string;
  link: string;
}

// Hours as they were saved, read back through the same check, so a row written by an older build can't put a bad week on screen.
function hoursOf(raw: string | null): BusinessHours | null {
  if (!raw) return null;
  try {
    return cleanHours(JSON.parse(raw));
  } catch {
    return null;
  }
}

function profileOfRow(r: ProfileRow): BusinessProfile {
  return {
    on: !!r.enabled,
    category: isCategory(r.category) ? r.category : "other",
    description: r.description,
    address: r.address,
    website: r.website,
    email: r.email,
    hours: hoursOf(r.hours),
    greeting: r.greeting,
    greetingOn: !!r.greeting_on,
    away: r.away,
    awayOn: !!r.away_on,
    awayNow: !!r.away_now,
  };
}

// The profile as everyone sees it: the notes only while they are on.
function cardOf(r: ProfileRow, items: number): BusinessCard {
  const p = profileOfRow(r);
  return {
    category: p.category,
    description: p.description,
    address: p.address,
    website: p.website,
    email: p.email,
    hours: p.hours,
    greeting: p.greetingOn ? p.greeting : "",
    away: p.awayOn ? p.away : "",
    awayNow: p.awayNow,
    items,
  };
}

function itemOf(r: ItemRow): CatalogueItem {
  let photos: string[] = [];
  try {
    const list = JSON.parse(r.photos) as unknown;
    if (Array.isArray(list)) photos = list.filter((p): p is string => typeof p === "string").slice(0, ITEM_PHOTOS);
  } catch {
    photos = [];
  }
  return { id: r.id, name: r.name, price: r.price === null ? null : Number(r.price), currency: r.currency, description: r.description, photos, link: r.link };
}

// The business cards of some people, for userFor and usersFor (lib/server/accounts.ts): one query, however many people.
// Only accounts with Business tools on have one.
export async function businessCards(ids: string[]): Promise<Map<string, BusinessCard>> {
  const out = new Map<string, BusinessCard>();
  if (ids.length === 0) return out;
  const rows = await all<ProfileRow & { items: number }>(
    `SELECT p.*, (SELECT COUNT(*) FROM business_items i WHERE i.owner_id = p.user_id) AS items
       FROM business_profiles p WHERE p.enabled AND p.user_id = ANY(?::text[])`,
    [ids],
  );
  for (const r of rows) out.set(r.user_id, cardOf(r, Number(r.items)));
  return out;
}

// The business's own profile, notes it has turned off included. null: Business tools were never turned on.
export async function profileOf(userId: string): Promise<BusinessProfile | null> {
  const row = await one<ProfileRow>("SELECT * FROM business_profiles WHERE user_id = ?", [userId]);
  return row ? profileOfRow(row) : null;
}

// Turns Business tools on or off. The first time on, the profile starts empty in the "other" category; off keeps it all.
export async function setBusinessOn(userId: string, on: boolean): Promise<BusinessProfile> {
  const now = Date.now();
  await run(
    `INSERT INTO business_profiles (user_id, enabled, created_at, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET enabled = EXCLUDED.enabled, updated_at = EXCLUDED.updated_at`,
    [userId, on, now, now],
  );
  return (await profileOf(userId))!;
}

// Changes some of the profile's fields. Each one is checked here, whatever the screen sent; a field that isn't named stays.
export async function saveProfile(userId: string, patch: BusinessPatch): Promise<Result<{ profile: BusinessProfile }>> {
  const current = await profileOf(userId);
  if (!current?.on) return failure("business.off");
  if (!patch || typeof patch !== "object") return failure("settings.unavailable");
  const set: Record<string, unknown> = {};
  if (patch.category !== undefined) {
    if (!isCategory(patch.category)) return failure("business.categoryUnavailable");
    set.category = patch.category;
  }
  const texts: [keyof BusinessPatch, string, number][] = [
    ["description", "description", DESCRIPTION_MAX],
    ["address", "address", ADDRESS_MAX],
    ["greeting", "greeting", NOTE_MAX],
    ["away", "away", NOTE_MAX],
  ];
  for (const [key, column, max] of texts) {
    if (patch[key] === undefined) continue;
    const text = cleanText(patch[key], max);
    if (text === null) return failure("business.textTooLong", { max });
    set[column] = text;
  }
  if (patch.website !== undefined) {
    const url = cleanUrl(patch.website, WEBSITE_MAX);
    if (url === null) return failure("business.websiteInvalid");
    set.website = url;
  }
  if (patch.email !== undefined) {
    const email = cleanEmail(patch.email);
    if (email === null) return failure("business.emailInvalid");
    set.email = email;
  }
  if (patch.hours !== undefined) {
    if (patch.hours === null) set.hours = null;
    else {
      const hours = cleanHours(patch.hours);
      if (!hours) return failure("business.hoursInvalid");
      set.hours = JSON.stringify(hours);
    }
  }
  const switches: [keyof BusinessPatch, string][] = [
    ["greetingOn", "greeting_on"],
    ["awayOn", "away_on"],
    ["awayNow", "away_now"],
  ];
  for (const [key, column] of switches) {
    if (patch[key] === undefined) continue;
    if (typeof patch[key] !== "boolean") return failure("settings.unavailable");
    set[column] = patch[key];
  }
  const columns = Object.keys(set);
  if (columns.length) {
    // The column names come from the lists above, never from the browser.
    await run(`UPDATE business_profiles SET ${columns.map((c) => `${c} = ?`).join(", ")}, updated_at = ? WHERE user_id = ?`, [...columns.map((c) => set[c]), Date.now(), userId]);
  }
  return { ok: true, profile: (await profileOf(userId))! };
}

// ----- The catalogue -----

export async function itemsOf(ownerId: string): Promise<CatalogueItem[]> {
  const rows = await all<ItemRow>("SELECT * FROM business_items WHERE owner_id = ? ORDER BY position DESC, id", [ownerId]);
  return rows.map(itemOf);
}

// A business's catalogue for someone looking at its profile: anyone signed in, unless the business has blocked them.
export async function catalogueFor(viewer: string, ownerId: string): Promise<Result<{ items: CatalogueItem[] }>> {
  if (typeof ownerId !== "string" || ownerId.length > 100) return failure("business.notBusiness");
  const on = await one<{ enabled: boolean }>("SELECT enabled FROM business_profiles WHERE user_id = ?", [ownerId]);
  if (!on?.enabled) return failure("business.notBusiness");
  if (viewer !== ownerId && (await one("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?", [ownerId, viewer]))) return failure("business.notBusiness");
  return { ok: true, items: await itemsOf(ownerId) };
}

const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// An item's photos, checked: at most ITEM_PHOTOS, each a picture this business uploaded in one piece (PUT /media/<id>). A
// file sent in sealed parts is a chat's, not a public picture, and is refused.
async function checkedPhotos(owner: string, raw: unknown): Promise<string[] | ErrorCode> {
  if (!Array.isArray(raw)) return "business.photoMissing";
  if (raw.length > ITEM_PHOTOS) return "business.photosTooMany";
  const out: string[] = [];
  for (const src of raw) {
    const id = typeof src === "string" ? MEDIA_PATH.exec(src)?.[1] : undefined;
    if (!id) return "business.photoMissing";
    const row = await one<{ owner_id: string; mime: string; size: number }>("SELECT owner_id, mime, size FROM media WHERE id = ?", [id]);
    if (!row || row.owner_id !== owner || !row.mime.startsWith("image/") || Number(row.size) <= 0) return "business.photoMissing";
    if (await one("SELECT 1 FROM media_chunks WHERE media_id = ?", [id])) return "business.photoMissing";
    const path = `/media/${id}`;
    if (!out.includes(path)) out.push(path);
  }
  return out;
}

// A photo an item no longer shows is deleted, unless something else still does: another item, a profile, a group or a post.
// A card already sent into a chat then shows the item without its picture; its name and price stay, sealed in the message.
async function dropPhotos(paths: string[]): Promise<void> {
  for (const path of paths) {
    const id = MEDIA_PATH.exec(path)?.[1];
    if (!id) continue;
    // An id may hold "_", which LIKE reads as any letter, so it is escaped.
    const used = await one(
      `SELECT 1 FROM business_items WHERE photos LIKE ? ESCAPE '\\' UNION ALL SELECT 1 FROM users WHERE photo = ? OR banner = ?
         UNION ALL SELECT 1 FROM chats WHERE photo = ? OR banner = ? UNION ALL SELECT 1 FROM channel_posts WHERE media = ? LIMIT 1`,
      [`%"${path.replace(/_/g, "\\_")}"%`, id, id, id, id, id],
    );
    if (!used) await removeMedia(id);
  }
}

export interface ItemInput {
  id?: string;
  name: string;
  price: number | null;
  currency: string;
  description: string;
  photos: string[];
  link: string;
}

// Adds an item to the catalogue (no id) or changes one of the business's own. Everything is checked here.
export async function saveItem(owner: string, input: ItemInput): Promise<Result<{ item: CatalogueItem }>> {
  if (!(await one<{ enabled: boolean }>("SELECT enabled FROM business_profiles WHERE user_id = ? AND enabled", [owner]))) return failure("business.off");
  if (!input || typeof input !== "object") return failure("business.itemName");
  const name = cleanText(input.name, ITEM_NAME_MAX, false);
  if (!name) return failure("business.itemName");
  const price = input.price;
  if (price !== null && (typeof price !== "number" || !Number.isSafeInteger(price) || price < 0 || price > PRICE_MAX)) return failure("business.priceInvalid");
  if (!isCurrency(input.currency)) return failure("business.currencyUnavailable");
  const description = cleanText(input.description ?? "", ITEM_DESCRIPTION_MAX);
  if (description === null) return failure("business.textTooLong", { max: ITEM_DESCRIPTION_MAX });
  const link = cleanUrl(input.link ?? "", LINK_MAX);
  if (link === null) return failure("business.linkInvalid");
  const photos = await checkedPhotos(owner, input.photos);
  if (typeof photos === "string") return failure(photos, { max: ITEM_PHOTOS });
  const now = Date.now();
  if (input.id !== undefined) {
    if (typeof input.id !== "string" || !BUSINESS_ID.test(input.id)) return failure("business.itemGone");
    const before = await one<ItemRow>("SELECT * FROM business_items WHERE id = ? AND owner_id = ?", [input.id, owner]);
    if (!before) return failure("business.itemGone");
    await run("UPDATE business_items SET name = ?, price = ?, currency = ?, description = ?, photos = ?, link = ?, updated_at = ? WHERE id = ?", [
      name,
      price,
      input.currency,
      description,
      JSON.stringify(photos),
      link,
      now,
      input.id,
    ]);
    await dropPhotos(itemOf(before).photos.filter((p) => !photos.includes(p)));
    return { ok: true, item: { id: input.id, name, price, currency: input.currency, description, photos, link } };
  }
  const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM business_items WHERE owner_id = ?", [owner]);
  if (Number(count?.n ?? 0) >= MAX_ITEMS) return failure("business.itemsFull", { max: MAX_ITEMS });
  const id = randomUUID();
  await run(
    "INSERT INTO business_items (id, owner_id, name, price, currency, description, photos, link, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [id, owner, name, price, input.currency, description, JSON.stringify(photos), link, now, now, now],
  );
  return { ok: true, item: { id, name, price, currency: input.currency, description, photos, link } };
}

// Takes an item out of the catalogue, with its photos. Cards already sent stay in their chats.
export async function removeItem(owner: string, id: string): Promise<Result> {
  if (typeof id !== "string" || !BUSINESS_ID.test(id)) return failure("business.itemGone");
  const before = await one<ItemRow>("SELECT * FROM business_items WHERE id = ? AND owner_id = ?", [id, owner]);
  if (!before) return { ok: true };
  await run("DELETE FROM business_items WHERE id = ?", [id]);
  await dropPhotos(itemOf(before).photos);
  return { ok: true };
}
