// Answering a ring, as one movement: the green key slides to the middle of the foot and stretches into the red End key the
// call will have there, its handset turning over on the way, while the ring's other keys fade; the call's own keys then come
// out round it. The key that moves is a stand-in over both screens, since the ring and the call are two of them; it lands on
// the call's real End key (EndButton) and is gone.
import { motionReduced, springCss } from "./spring-css";

const GO = springCss(0.46, 0.14);
const END_W = 172;
const END_H = 68;

export function answerFlight(key: HTMLElement | null) {
  if (!key || motionReduced() || !matchMedia("(max-width: 767px)").matches) return;
  const r = key.getBoundingClientRect();
  if (!r.width) return;
  const html = document.documentElement;
  const css = getComputedStyle(key);
  const green = css.backgroundColor;
  const red = getComputedStyle(html).getPropertyValue("--call-end").trim() || "#ff3b30";
  const w = window.innerWidth;
  // Where the call's End key stands (ControlBar): in the middle, over the phone's own bar.
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;bottom:0;height:max(16px,env(safe-area-inset-bottom));visibility:hidden";
  document.body.append(probe);
  const foot = probe.offsetHeight;
  probe.remove();
  const x = (w - END_W) / 2;
  const y = window.innerHeight - foot - END_H;
  const pill = document.createElement("div");
  pill.setAttribute("aria-hidden", "true");
  pill.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${END_W}px;height:${END_H}px;border-radius:999px;z-index:90;display:grid;place-items:center;color:#fff;pointer-events:none;background:${green};will-change:clip-path,transform`;
  // The red comes out from the middle of the green, rather than the green turning brown on its way to red.
  const ink = document.createElement("div");
  ink.style.cssText = `position:absolute;inset:0;border-radius:inherit;background:${red}`;
  pill.append(ink);
  const icon = key.querySelector("svg")?.cloneNode(true) as SVGElement | undefined;
  if (icon) {
    icon.style.position = "relative";
    pill.append(icon);
  }
  document.body.append(pill);
  html.setAttribute("data-answering", "");
  key.style.visibility = "hidden";
  // It is its full size from the start and only shown as much of as the key is, so its ends stay round as it stretches.
  const side = (END_W - r.width) / 2;
  const top = (END_H - r.height) / 2;
  const dx = r.left + r.width / 2 - (x + END_W / 2);
  const dy = r.top + r.height / 2 - (y + END_H / 2);
  const run = { duration: GO.duration, easing: GO.easing, fill: "both" as const };
  pill.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], run);
  pill.animate([{ clipPath: `inset(${top}px ${side}px round 999px)` }, { clipPath: `inset(0px 0px round 999px)` }], run);
  ink.animate([{ clipPath: "circle(0px at 50% 50%)" }, { clipPath: `circle(${END_W / 2 + 6}px at 50% 50%)` }], { duration: 300, delay: 70, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "both" });
  icon?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(135deg)" }], run);

  const started = performance.now();
  const finish = () => {
    html.removeAttribute("data-answering");
    pill.remove();
  };
  const look = () => {
    const end = document.querySelector<HTMLElement>("[data-call-end]");
    const waited = performance.now() - started;
    // Never answered after all (the caller gave up, a slow line): it fades where it is.
    if (!end && waited > 6000) return void pill.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }).finished.then(finish, finish);
    if (!end || waited < GO.duration * 0.62) return void requestAnimationFrame(look);
    html.removeAttribute("data-answering");
    const mid = window.innerWidth / 2;
    for (const [i, k] of [...(end.parentElement?.children ?? [])].entries()) {
      if (k === end || !(k as HTMLElement).offsetWidth) continue;
      const b = k.getBoundingClientRect();
      k.animate([{ opacity: 0, transform: `translate(${((mid - (b.left + b.width / 2)) * 0.35).toFixed(0)}px, 26px) scale(0.5)` }, { opacity: 1, transform: "none" }], { duration: 420, delay: i * 28, easing: springCss(0.36, 0.2).easing, fill: "backwards" });
    }
    window.setTimeout(finish, Math.max(0, GO.duration - waited) + 40);
  };
  requestAnimationFrame(look);
}
