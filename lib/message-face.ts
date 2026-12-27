// How a message looks in a preview of a theme that isn't the page's own (Settings, Appearance).
export interface FaceColours {
  bg: string;
  in: string;
  inText: string;
  out: string;
  outText: string;
}
export function messageFace(mine: boolean, c: FaceColours): Record<string, string> {
  return mine ? { background: c.out, color: c.outText } : { background: c.in, color: c.inText, boxShadow: "0 1px 1px rgb(0 0 0 / 0.06)" };
}
