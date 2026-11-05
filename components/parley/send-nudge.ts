// The paper plane in lucide's Send sits towards its top-right corner: its weight is about 1.4 of the icon's 24 units
// right of and above the middle. Moving it back by that much puts it in the middle of a round button. Kept apart from
// photo-editor.tsx, so the send button on a video doesn't load the photo editor.
export function sendIconNudge(size: number, rtl: boolean) {
  const d = (size * 1.4) / 24;
  return `${rtl ? d : -d}px ${d}px`;
}
