// What a blank tab looked like, for the server's log (app/api/screen-report). The owner's phone once showed Chats as nothing
// but the tab bar (10 Dec 2026, after Connect), which nothing here could make happen again. tab-reveal.ts watches each tab as it
// is shown; when one has nothing visible in it, it is put right where it can be (a cover or a hide left on it), and this is
// sent: the shape of the page round the screen, never what it says. Only structure goes: tags, a few classes, data-
// attribute names, the styles that hide or move things, boxes, running animations, and the page's own state flags.
// Loaded only when a blank screen is found.

const MAX_NODES = 70;

function box(el: Element): string {
  const r = el.getBoundingClientRect();
  return `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
}

function name(el: Element): string {
  const cls = typeof el.className === "string" ? el.className.split(/\s+/).filter(Boolean).slice(0, 4).join(".") : "";
  const data = Array.from(el.attributes)
    .filter((a) => a.name.startsWith("data-") || a.name === "aria-hidden" || a.name === "inert" || a.name === "hidden")
    .map((a) => (a.name === "data-screen" || a.name === "data-build" ? `${a.name}=${a.value.slice(0, 24)}` : a.name))
    .join(" ");
  return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${data ? ` [${data}]` : ""}`;
}

function look(el: Element): string {
  const s = getComputedStyle(el);
  const parts = [box(el)];
  if (s.display !== "block" && s.display !== "flex") parts.push(`d=${s.display}`);
  if (s.visibility !== "visible") parts.push(`v=${s.visibility}`);
  if (s.opacity !== "1") parts.push(`o=${s.opacity}`);
  if (s.transform !== "none") parts.push(`t=${s.transform}`);
  if (s.translate !== "none" && s.translate) parts.push(`tr=${s.translate}`);
  if (s.clipPath !== "none") parts.push(`clip=${s.clipPath.slice(0, 60)}`);
  if (s.position !== "static") parts.push(`p=${s.position}`);
  if (s.zIndex !== "auto") parts.push(`z=${s.zIndex}`);
  if (s.overflowY !== "visible") parts.push(`oy=${s.overflowY}`);
  const html = el as HTMLElement;
  if (html.scrollTop) parts.push(`st=${Math.round(html.scrollTop)}/${html.scrollHeight}`);
  const inline = el.getAttribute("style");
  if (inline) parts.push(`style="${inline.replace(/--[\w-]+:[^;]*;?/g, "").slice(0, 160)}"`);
  return parts.join(" ");
}

export function describeBlank(screen: HTMLElement, area: string, why: Record<string, unknown>): string {
  const lines: string[] = [];
  lines.push(`area=${area} path=${location.pathname} vis=${document.visibilityState} vp=${innerWidth}x${innerHeight} vv=${Math.round(visualViewport?.width ?? 0)}x${Math.round(visualViewport?.height ?? 0)} hist=${history.length}`);
  lines.push(`why=${JSON.stringify(why)}`);
  const root = document.documentElement;
  lines.push(`html [${Array.from(root.attributes).map((a) => (a.name.startsWith("data-") ? `${a.name}=${a.value.slice(0, 20)}` : "")).filter(Boolean).join(" ")}] vars ${["--vvh", "--kb", "--vvt"].map((v) => `${v}=${root.style.getPropertyValue(v) || getComputedStyle(root).getPropertyValue(v) || "-"}`).join(" ")}`);
  const build = document.querySelector("[data-build]")?.getAttribute("data-build");
  if (build) lines.push(`build=${build.slice(0, 32)}`);
  // The way down to the screen, and the screen's neighbours in <main>.
  const chain: Element[] = [];
  for (let at: Element | null = screen; at && at !== document.body; at = at.parentElement) chain.unshift(at);
  lines.push("-- up to the screen");
  for (const el of chain) lines.push(`${name(el)} ${look(el)}`);
  const main = screen.parentElement;
  if (main) {
    lines.push("-- beside it");
    for (const el of Array.from(main.children)) if (el !== screen) lines.push(`${name(el)} ${look(el)}`);
  }
  // The screen itself, a few levels down.
  lines.push("-- inside");
  let n = 0;
  const walk = (el: Element, depth: number) => {
    if (n >= MAX_NODES) return;
    n += 1;
    lines.push(`${"  ".repeat(depth)}${name(el)} ${look(el)} kids=${el.childElementCount}`);
    if (depth >= 5) return;
    for (const kid of Array.from(el.children)) {
      const r = kid.getBoundingClientRect();
      // Rows of a list beyond the third say nothing more.
      if (kid.previousElementSibling?.previousElementSibling?.previousElementSibling && r.height < 120) continue;
      walk(kid, depth + 1);
    }
  };
  walk(screen, 0);
  // What is moving or held by an animation on the screen or round it.
  const anims = document.getAnimations().filter((a) => {
    const t = (a.effect as KeyframeEffect | null)?.target;
    return t instanceof Element && (screen.contains(t) || t.contains(screen));
  });
  if (anims.length) {
    lines.push("-- animations");
    for (const a of anims.slice(0, 12)) {
      const e = a.effect as KeyframeEffect;
      const props = e.getKeyframes().flatMap((k) => Object.keys(k).filter((p) => !["offset", "easing", "composite", "computedOffset"].includes(p)));
      lines.push(`${a.constructor.name} ${a.playState} t=${Math.round(Number(a.currentTime ?? -1))} fill=${e.getTiming().fill} ${[...new Set(props)].join(",")} on ${e.target ? name(e.target) : "-"}`);
    }
  }
  // What is over the middle of the screen.
  lines.push(`-- at the middle: ${document.elementsFromPoint(innerWidth / 2, innerHeight * 0.35).slice(0, 6).map(name).join(" > ")}`);
  return lines.join("\n").slice(0, 14000);
}

export function sendBlank(report: string) {
  void fetch("/api/screen-report", {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: report,
    keepalive: report.length < 60_000,
  }).catch(() => {});
}

// A screen still empty after what could be put right was: the page loads again, at most once in ten minutes, so a screen that
// really can't be drawn doesn't keep reloading.
const AGAIN_KEY = "parley.blankReload";
export function loadAgainOnce() {
  try {
    const last = Number(sessionStorage.getItem(AGAIN_KEY) || 0);
    if (Date.now() - last < 10 * 60_000) return;
    sessionStorage.setItem(AGAIN_KEY, String(Date.now()));
  } catch {
    return;
  }
  window.setTimeout(() => window.location.reload(), 400);
}
