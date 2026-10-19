// The country a browser's language points at, for reading national phone numbers: "en-AU" → "AU". Null when the tag
// has no region ("en", "hi"), which leaves the person's own number's country to read them.
export function regionFromLanguageTag(tag: string | undefined): string | null {
  if (!tag) return null;
  const parts = tag.split(/[-_]/);
  const region = parts.slice(1).find((p) => /^[A-Za-z]{2}$/.test(p) || /^\d{3}$/.test(p));
  return region && /^[A-Za-z]{2}$/.test(region) ? region.toUpperCase() : null;
}

// The region of this browser, read from its languages in order.
export function browserRegion(): string | null {
  if (typeof navigator === "undefined") return null;
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const region = regionFromLanguageTag(tag);
    if (region) return region;
  }
  return null;
}
