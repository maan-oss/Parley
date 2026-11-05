"use client";

// Opening a chat from its row: the row's picture lifts, then travels to the top of the conversation, as a chat opens in
// WhatsApp or Messages. The travelling picture is a copy above the page, so nothing waits on the browser taking a snapshot
// of the old screen (a view transition did, and on a desktop that froze the row for about a third of a second). It follows
// the conversation's picture every frame, so it keeps up while the screen slides in. The rest of the screen moves on its own
// (screenEnter, globals.css). Reduced motion, calm mode and a missing picture open the chat at once.
const LIFT_MS = 140;
const FOLLOW_MS = 90; // how quickly the copy closes on the picture: about a third of the way there in 30 ms
const FADE_MS = 200;
const WAIT_MS = 1400; // how long to wait for the conversation's picture before the copy fades out
const MAX_MS = 2600; // the copy never travels longer than this, whatever the picture does
const SETTLE_FRAMES = 6;
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function openChatWithFlight(from: HTMLElement | null, chatId: string, open: () => void, still: boolean) {
  if (still || !from || typeof from.animate !== "function") return open();
  const start = from.getBoundingClientRect();
  if (start.width === 0 || start.height === 0) return open();
  const startX = start.left + start.width / 2;
  const startY = start.top + start.height / 2;

  // The copy sits exactly where the row's picture is, so the swap to it is not seen.
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("data-chat-avatar");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${start.width}px`,
    height: `${start.height}px`,
    margin: "0",
    zIndex: "60",
    pointerEvents: "none",
    transformOrigin: "50% 50%",
  });
  // The row keeps its picture: the copy travels above it, so the list never loses the picture while the chat opens.
  document.body.appendChild(ghost);
  const lift = ghost.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }], { duration: LIFT_MS, easing: EASE_OUT, fill: "forwards" });

  const began = performance.now();
  let landing: HTMLElement | null = null;
  const finish = (landed: boolean) => {
    if (landing) landing.style.visibility = "";
    if (landed) return ghost.remove();
    // The conversation never showed its picture: the copy fades out where it is.
    const fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease-out", fill: "forwards" });
    fade.finished.then(() => ghost.remove(), () => ghost.remove());
  };

  // Follow: each frame the copy closes part of the way to the picture's current place and size, so it reaches the picture
  // and stays on it while the screen settles. It ends once the picture has stopped and the copy has caught up.
  const follow = (target: HTMLElement) => {
    // Hand the lift over to the copy's own transform without a frame of the picture at its normal size.
    ghost.style.transform = "translate(0px, 0px) scale(1.06)";
    lift.cancel();
    landing = target;
    target.style.visibility = "hidden";
    const cur = { x: 0, y: 0, s: 1.06 };
    let last = performance.now();
    let settled = 0;
    const step = (now: number) => {
      const r = target.getBoundingClientRect();
      const tx = r.left + r.width / 2 - startX;
      const ty = r.top + r.height / 2 - startY;
      const ts = r.width / start.width;
      const k = 1 - Math.exp(-(now - last) / FOLLOW_MS);
      last = now;
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      cur.s += (ts - cur.s) * k;
      ghost.style.transform = `translate(${cur.x}px, ${cur.y}px) scale(${cur.s})`;
      const close = Math.abs(tx - cur.x) < 0.5 && Math.abs(ty - cur.y) < 0.5 && Math.abs(ts - cur.s) < 0.002;
      settled = close ? settled + 1 : 0;
      if (settled >= SETTLE_FRAMES || now - began > MAX_MS) return finish(true);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Wait for the conversation's picture, a frame at a time; if it never comes, the copy fades out.
  const look = () => {
    const found = document.querySelector<HTMLElement>(`[data-chat-open-avatar="${chatId}"]`);
    if (found) return follow(found);
    if (performance.now() - began > WAIT_MS) return finish(false);
    requestAnimationFrame(look);
  };
  open();
  requestAnimationFrame(look);
}
