// Where a send's time goes, for the latency work. With PARLEY_TIMING=1 on the server, each step of a message's send is logged
// with the epoch time, so it can be lined up with the browser's own clock. Off by default: costs nothing when off.
const ON = process.env.PARLEY_TIMING === "1";

export function mark(step: string, messageId: string): void {
  if (ON) console.log(`[timing] ${Date.now()} ${messageId.slice(0, 8)} ${step}`);
}
