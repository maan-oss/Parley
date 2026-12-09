// A text update closed before it was shared keeps its words, colour, face and ink, and they are there again when the composer
// next opens (within six hours). Kept in memory only: an update's words are not written to the device unsealed. Sharing the
// update, or the photo or video its words went to as a caption, lets it go.
export type TextDraft = { body: string; bg: string; font: string; ink: string | null; at: number };

const TEXT_DRAFT_MS = 6 * 60 * 60 * 1000;
let textDraft: TextDraft | null = null;

export function keptTextDraft(): TextDraft | null {
  return textDraft && Date.now() - textDraft.at < TEXT_DRAFT_MS ? textDraft : null;
}
export function keepTextDraft(draft: TextDraft | null) {
  textDraft = draft;
}
export function dropTextDraft() {
  textDraft = null;
}
