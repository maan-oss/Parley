// Where a send's time goes in the browser, for the latency work. Logs only when the page sets window.__parleyTiming (the latency
// test does, through an init script), with the epoch time, so it lines up with the test's own clock. Costs nothing otherwise.
// Each line names its page (window.__parleyWho, set by the test) and, for an op that is not a message, the op's kind.
export function ctime(step: string, id?: string, label?: string): void {
  const w = typeof window !== "undefined" ? (window as unknown as { __parleyTiming?: boolean; __parleyWho?: string }) : undefined;
  if (w?.__parleyTiming) {
    console.log(`[client-timing] ${Date.now()} ${w.__parleyWho ?? "?"} ${(id ?? "-").slice(0, 8)} ${step}${label ? ` ${label}` : ""}`);
  }
}
