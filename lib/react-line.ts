import { reactionsWith, type Reaction } from "./channel";

// Reactions pressed quickly, sent calmly. What the finger last chose is what shows, from the first tap on: the server's answers
// are only ever the ground under it. One line per post: while one request is out nothing else is sent for that post, so answers
// can't pass each other, and when it is back only what still differs is sent. Up, down, up within a moment sends one "up".
type Answer = { ok: boolean; reactions?: Reaction[] };
interface Line {
  // What the server last said, and what the person wants of each emoji they pressed.
  base: Reaction[];
  want: Map<string, boolean>;
  going: boolean;
  send: (emoji: string, on: boolean) => Promise<Answer>;
  show: (reactions: Reaction[]) => void;
  refused: (why: never) => void;
}

const REST_MS = 180;
const lines = new Map<string, Line>();
// Counts every change of what the server holds, so a read of the feed that left before one can be told from one that left after.
let moves = 0;
export const reactionMoves = () => moves;

const mineIn = (list: Reaction[], emoji: string) => !!list.find((r) => r.emoji === emoji)?.mine;
const over = (base: Reaction[], want: Map<string, boolean>) => [...want].reduce((list, [emoji, on]) => reactionsWith(list, emoji, on), base);

// A post read from the server, with what is still being chosen laid over it.
export function heldReactions(postId: string, read: Reaction[]): Reaction[] {
  const line = lines.get(postId);
  return line ? over(read, line.want) : read;
}

// Only one of the two thumbs is ever on.
const OTHER: Record<string, string> = { "👍": "👎", "👎": "👍" };

export function pressReaction<A extends Answer>(
  postId: string,
  shown: Reaction[],
  emoji: string,
  to: { send: (emoji: string, on: boolean) => Promise<A>; show: (reactions: Reaction[]) => void; refused: (why: A) => void },
): void {
  const calls = to as unknown as Pick<Line, "send" | "show" | "refused">;
  let line = lines.get(postId);
  if (line) Object.assign(line, calls);
  else lines.set(postId, (line = { base: shown, want: new Map(), going: false, ...calls }));
  // Read from the line, not from what the screen last drew: two taps can land before it draws again.
  const on = !mineIn(over(line.base, line.want), emoji);
  line.want.set(emoji, on);
  const other = OTHER[emoji];
  if (on && other && mineIn(over(line.base, line.want), other)) line.want.set(other, false);
  moves++;
  line.show(over(line.base, line.want));
  if (!line.going) void run(postId, line);
}

async function run(postId: string, line: Line) {
  line.going = true;
  for (;;) {
    // A moment for the finger to settle, so a flurry is one request.
    await new Promise((r) => setTimeout(r, REST_MS));
    // What still differs, a thumb coming off before the other goes on.
    const next = [...line.want].filter(([e, on]) => mineIn(line.base, e) !== on).sort((a, b) => Number(a[1]) - Number(b[1]))[0];
    if (!next) break;
    const res = await line.send(next[0], next[1]);
    moves++;
    if (!res.ok || !res.reactions) {
      line.want.clear();
      line.show(line.base);
      line.refused(res as never);
      break;
    }
    line.base = res.reactions;
    line.show(over(line.base, line.want));
  }
  lines.delete(postId);
}
