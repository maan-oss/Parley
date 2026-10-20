// The phone's own contacts, in the Capacitor apps (through @capacitor-community/contacts). Nothing is sent from here: the
// screen lets the person choose the contacts, and only the numbers of the chosen ones are checked on the server
// (findByNumbers). In a browser this returns null, and the browser's contact picker is used instead.
import { isNativeShell } from "./files";

export type PhoneContact = { id: string; name: string; numbers: string[] };
export type PhoneContacts = { ok: true; contacts: PhoneContact[] } | { ok: false };

const GRANTED = ["granted", "limited"];

// The contacts that have a number, sorted by name. Asks for permission the first time; `ok: false` when it is refused.
export async function phoneContacts(): Promise<PhoneContacts | null> {
  if (!(await isNativeShell())) return null;
  const { Contacts } = await import("@capacitor-community/contacts");
  let status = await Contacts.checkPermissions();
  if (!GRANTED.includes(status.contacts)) status = await Contacts.requestPermissions();
  if (!GRANTED.includes(status.contacts)) return { ok: false };
  const { contacts } = await Contacts.getContacts({ projection: { name: true, phones: true } });
  const list: PhoneContact[] = [];
  for (const c of contacts) {
    const numbers = (c.phones ?? []).flatMap((p) => (p.number && p.number.trim() !== "" ? [p.number.trim()] : []));
    if (numbers.length === 0) continue;
    const name = c.name?.display || [c.name?.given, c.name?.family].filter(Boolean).join(" ") || numbers[0];
    list.push({ id: c.contactId, name, numbers });
  }
  list.sort((a, b) => a.name.localeCompare(b.name));
  return { ok: true, contacts: list };
}
