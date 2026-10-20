// Reads contacts from a .vcf file (vCard 2.1, 3.0 or 4.0), which iPhone and Android both export from their contacts. Each
// card gives its name and its phone numbers. Numbers are returned as the file writes them; the server reads them with the
// same rules as numbers typed in (findByNumbers).

export type VCardContact = { name: string; phones: string[] };

// A long line is folded onto the next line, which starts with a space or a tab.
function unfold(source: string): string[] {
  const out: string[] = [];
  for (const line of source.replace(/\r\n?/g, "\n").split("\n")) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && out.length > 0) out[out.length - 1] += line.slice(1);
    else out.push(line);
  }
  return out;
}

// "TEL;TYPE=CELL:+61 412 345 678" → "+61 412 345 678". Only the value is kept; the parameters are not part of the number.
function valueOf(line: string): string {
  const i = line.indexOf(":");
  return i < 0 ? "" : line.slice(i + 1).trim();
}

// The card's name, as the name a person would see: the formatted name (FN) when it is there, else the N field read first name then family name.
function nameOf(fields: Map<string, string>): string {
  const fn = fields.get("FN");
  if (fn) return fn;
  const n = fields.get("N") ?? "";
  const [family = "", given = ""] = n.split(";");
  return [given, family].map((s) => s.trim()).filter(Boolean).join(" ");
}

export function parseVCard(source: string): VCardContact[] {
  const contacts: VCardContact[] = [];
  let card: Map<string, string> | null = null;
  let phones: string[] = [];
  for (const line of unfold(source)) {
    const key = line.split(/[:;]/, 1)[0].toUpperCase();
    if (key === "BEGIN" && /:\s*VCARD\s*$/i.test(line)) {
      card = new Map();
      phones = [];
    } else if (key === "END" && card && /:\s*VCARD\s*$/i.test(line)) {
      const name = nameOf(card);
      const unique = [...new Set(phones.filter(Boolean))];
      if (name || unique.length > 0) contacts.push({ name: name || unique[0], phones: unique });
      card = null;
    } else if (card) {
      if (key === "TEL") phones.push(valueOf(line).replace(/^tel:/i, ""));
      else if (key === "FN" || key === "N") card.set(key, valueOf(line).replace(/;/g, key === "N" ? ";" : " ").trim());
    }
  }
  return contacts;
}
