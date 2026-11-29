"use client";

// The Parley browser: where a link opens when it's tapped in Parley. The page shows as the website draws it, from a copy the
// server fetched with the site's own code taken out (lib/server/link-view.ts, snapshot), in a sandboxed frame: nothing of the
// site's runs and no form on it sends. A page that is only an app's shell shows in Parley's reading view (its words, headings,
// lists, tables and pictures, drawn here by React) or as a card. Links in the page open here too, with a way back.
//
// The link is checked as it opens, and the result sits in the address capsule: a lock when nothing was found, an amber shield
// to be careful, a red one when it looks dangerous (the page is then held back behind a warning). Tapping the capsule shows
// the check. The ⋯ menu copies the link, opens it in the phone's or computer's own browser, or reports it as a scam; opening it
// outside runs the check in front of the person first, step by step, and asks again if anything was found.
//
// It slides in from the end side: beside the chat on a wide screen (ChatsFrame), over the screen on a phone, or as a panel
// over any other screen on a computer (LinkBrowserHost).
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, ChevronRight, Copy, ExternalLink, Flag, Globe, Lock, LockOpen, MoreHorizontal, RotateCw, ShieldAlert, ShieldCheck, ShieldQuestion, ShieldX, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { addressSignals, verdictOf, type LinkLevel, type Signal } from "@/lib/link-check";
import type { LinkView, ReaderNode } from "@/lib/link-view-types";
import { followLink, inPhoneBrowser, openInBrowserSheet } from "@/lib/native/browser";
import { useI18n } from "./i18n";
import { popSpring, spring } from "./motion";
import { springCss } from "./spring-css";
import { PanelGlyph } from "./panel-glyph";
import { copyText } from "./call-link-store";
import { useApp } from "./provider";
import { trackFrame, type FrameHistory } from "./frame-history";
import { useTooltip } from "./tooltip";
import { ActionMenu, BackChevron, Button, IconButton, revealWhenLoaded, Sheet, SheetActions, usePrefersReducedMotion, type MenuItem } from "./ui";

type T = ReturnType<typeof useI18n>["t"];

// ----- Loading a page -----

type Loaded = { status: "ready"; view: LinkView } | { status: "failed" };
const views = new Map<string, Promise<Loaded>>();

function loadView(url: string, lang: string, fresh = false): Promise<Loaded> {
  const key = `${lang}|${url}`;
  const kept = views.get(key);
  if (kept && !fresh) return kept;
  const pending: Promise<Loaded> = fetch("/api/link/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, lang }) })
    .then(async (r) => (r.ok ? { status: "ready" as const, view: (await r.json()) as LinkView } : { status: "failed" as const }))
    .catch(() => ({ status: "failed" as const }));
  views.set(key, pending);
  void pending.then((l) => {
    if (l.status === "failed") views.delete(key);
  });
  if (views.size > 40) views.delete(views.keys().next().value as string);
  return pending;
}

// A link the pointer rests on, or presses, in a page: its page is fetched ahead, so it opens at once when tapped. A few at
// a time, and only links that look like pages.
let warming = 0;
function warmView(url: string, lang: string) {
  if (warming >= 2 || views.has(`${lang}|${url}`) || !/^https?:\/\//i.test(url) || /\.(?:pdf|zip|apk|exe|dmg|mp4|mp3|jpe?g|png|gif|webp)(?:$|[?#])/i.test(url)) return;
  warming++;
  void loadView(url, lang).finally(() => warming--);
}

function useView(url: string, lang: string, attempt: number): Loaded | null {
  const [got, setGot] = useState<{ key: string; loaded: Loaded } | null>(null);
  const key = `${lang}|${url}|${attempt}`;
  useEffect(() => {
    let live = true;
    void loadView(url, lang, attempt > 0).then((loaded) => {
      if (live) setGot({ key, loaded });
    });
    return () => {
      live = false;
    };
  }, [url, lang, attempt, key]);
  return got?.key === key ? got.loaded : null;
}

// Opens a link outside Parley: the phone's browser sheet in the Android app, a new tab or the browser elsewhere.
function openOutside(href: string) {
  if (inPhoneBrowser()) {
    void openInBrowserSheet(href).then((ok) => {
      if (!ok) followLink(href);
    });
    return;
  }
  followLink(href);
}

// ----- The words for a finding -----

function reasonText(s: Signal, t: T): string {
  switch (s.code) {
    case "lookalike":
      return t("thread.linkCheck.lookalike", { brand: s.brand ?? "", host: s.host ?? "" });
    case "userinfo":
    case "leadsTo":
      return t(`thread.linkCheck.${s.code}`, { host: s.host ?? "" });
    case "fakeLogin":
      return t("thread.linkCheck.fakeLogin", { brand: s.brand ?? "" });
    case "young":
    case "reported":
      return t(`thread.linkCheck.${s.code}`, { count: s.count ?? 1 });
    default:
      return t(`thread.linkCheck.${s.code}`);
  }
}

const LEVEL_TONE: Record<LinkLevel, { icon: LucideIcon; well: string; ink: string }> = {
  safe: { icon: ShieldCheck, well: "bg-[color-mix(in_oklab,#16a34a_14%,transparent)]", ink: "text-[color-mix(in_oklab,#15803d_88%,var(--foreground))] dark:text-emerald-300" },
  caution: { icon: ShieldAlert, well: "bg-[color-mix(in_oklab,#d97706_15%,transparent)]", ink: "text-[color-mix(in_oklab,#b45309_88%,var(--foreground))] dark:text-amber-300" },
  danger: { icon: ShieldX, well: "bg-(--danger)/14", ink: "text-(--danger)" },
  unknown: { icon: ShieldQuestion, well: "bg-foreground/[0.07]", ink: "text-muted-foreground" },
};

const levelTitle = (level: LinkLevel, t: T) => t(`thread.linkCheck.${level}`);

// What the person reads about a link: the findings that weigh, and where it leads when that's somewhere else.
function shownReasons(signals: readonly Signal[]): Signal[] {
  return signals.filter((s) => s.weight >= 2 || s.code === "leadsTo");
}

function Reasons({ signals, className }: { signals: readonly Signal[]; className?: string }) {
  const { t } = useI18n();
  const list = shownReasons(signals);
  if (!list.length) return null;
  return (
    <ul className={cn("flex flex-col gap-2.5 text-start", className)}>
      {list.map((s, i) => (
        <motion.li
          key={`${s.code}-${i}`}
          initial={{ opacity: 0, transform: "translateY(6px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ ...spring, delay: 0.04 * i }}
          className="flex items-start gap-2.5 text-[14.5px] leading-snug"
        >
          <span aria-hidden className={cn("mt-[7px] size-1.5 shrink-0 rounded-full", s.weight >= 4 ? "bg-(--danger)" : s.weight >= 2 ? "bg-amber-500" : "bg-foreground/30")} />
          <span className="min-w-0 [overflow-wrap:anywhere]">{reasonText(s, t)}</span>
        </motion.li>
      ))}
    </ul>
  );
}

// ----- The safe view -----

function SiteIcon({ host, size = 18 }: { host: string; size?: number }) {
  const [gone, setGone] = useState(false);
  if (!host || gone) return <Globe size={size - 2} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/site-icon?host=${encodeURIComponent(host)}`} alt="" width={size} height={size} onError={() => setGone(true)} className="shrink-0 rounded-[5px] object-contain" style={{ width: size, height: size }} />
  );
}

function hasImage(nodes: ReaderNode[] | null, depth = 0): boolean {
  if (!nodes || depth > 3) return false;
  return nodes.slice(0, 4).some((n) => typeof n !== "string" && (n.t === "img" || hasImage(n.c ?? null, depth + 1)));
}

function YouTube({ id, title }: { id: string; title: string }) {
  return (
    <div className="my-5 overflow-hidden rounded-[16px] bg-black shadow-[0_10px_30px_-18px_rgb(0_0_0/0.5)]">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`}
        title={title || "YouTube"}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full"
      />
    </div>
  );
}

function Blocks({ nodes, onLink, inPre = false }: { nodes: ReaderNode[]; onLink: (href: string) => void; inPre?: boolean }): ReactNode {
  return nodes.map((n, i) => {
    if (typeof n === "string") return n;
    const kids = n.c ? <Blocks nodes={n.c} onLink={onLink} inPre={inPre || n.t === "pre"} /> : null;
    switch (n.t) {
      case "p":
        return <p key={i} className="my-[1.05em] text-[17px] leading-[1.68]">{kids}</p>;
      case "h2":
        return <h2 key={i} className="mt-9 mb-3 text-[22px] leading-tight font-semibold tracking-[-0.015em] text-balance">{kids}</h2>;
      case "h3":
        return <h3 key={i} className="mt-7 mb-2.5 text-[19px] leading-snug font-semibold tracking-[-0.01em]">{kids}</h3>;
      case "h4":
        return <h4 key={i} className="mt-6 mb-2 text-[17px] font-semibold">{kids}</h4>;
      case "ul":
        return <ul key={i} className="my-4 list-disc space-y-1.5 ps-6 text-[17px] leading-[1.6] marker:text-foreground/40">{kids}</ul>;
      case "ol":
        return <ol key={i} className="my-4 list-decimal space-y-1.5 ps-6 text-[17px] leading-[1.6] marker:text-foreground/50">{kids}</ol>;
      case "li":
        return <li key={i} className="ps-1">{kids}</li>;
      case "blockquote":
        return <blockquote key={i} className="my-6 border-s-[3px] border-foreground/15 ps-4 text-[17px] leading-[1.65] text-foreground/80">{kids}</blockquote>;
      case "pre":
        return <pre key={i} dir="ltr" className="my-5 overflow-x-auto rounded-[14px] bg-foreground/[0.05] p-4 font-mono text-[13.5px] leading-relaxed whitespace-pre">{kids}</pre>;
      case "code":
        return inPre ? <code key={i}>{kids}</code> : <code key={i} className="rounded-[5px] bg-foreground/[0.07] px-1 py-px font-mono text-[0.88em]">{kids}</code>;
      case "strong":
        return <strong key={i} className="font-semibold">{kids}</strong>;
      case "em":
        return <em key={i}>{kids}</em>;
      case "s":
        return <s key={i}>{kids}</s>;
      case "sub":
        return <sub key={i}>{kids}</sub>;
      case "sup":
        return <sup key={i}>{kids}</sup>;
      case "mark":
        return <mark key={i} className="rounded-[3px] bg-amber-200/70 px-0.5 text-inherit dark:bg-amber-400/30">{kids}</mark>;
      case "a":
        return (
          <a
            key={i}
            href={n.href}
            data-link-browser
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              if (n.href) onLink(n.href);
            }}
            className="underline decoration-current/35 underline-offset-[3px] transition-colors hover:decoration-current"
          >
            {kids}
          </a>
        );
      case "br":
        return <br key={i} />;
      case "hr":
        return <hr key={i} className="my-9 border-foreground/10" />;
      case "img":
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            ref={revealWhenLoaded}
            src={n.src}
            alt={n.alt ?? ""}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="my-6 h-auto max-w-full rounded-[16px] bg-foreground/[0.04]"
            style={n.w && n.h ? { aspectRatio: `${n.w} / ${n.h}`, width: n.w < 560 ? n.w : "100%" } : { width: "100%" }}
          />
        );
      case "figure":
        return <figure key={i} className="my-6 [&>img]:my-0">{kids}</figure>;
      case "figcaption":
        return <figcaption key={i} className="mt-2 text-center text-[13.5px] leading-snug text-muted-foreground">{kids}</figcaption>;
      case "table":
        return (
          <div key={i} className="my-6 overflow-x-auto rounded-[12px] ring-1 ring-foreground/10">
            <table className="w-full border-collapse text-[14.5px]">
              <tbody>{kids}</tbody>
            </table>
          </div>
        );
      case "tr":
        return <tr key={i} className="border-b border-foreground/[0.07] last:border-0">{kids}</tr>;
      case "th":
        return <th key={i} className="bg-foreground/[0.04] px-3 py-2 text-start align-top font-semibold">{kids}</th>;
      case "td":
        return <td key={i} className="px-3 py-2 align-top">{kids}</td>;
      case "yt":
        return n.id ? <YouTube key={i} id={n.id} title="" /> : null;
      default:
        return null;
    }
  });
}

// The website as it looks (lib/server/link-view.ts, snapshot): the page's own HTML and styles in a sandboxed frame with no
// origin of its own, where no form sends. A page the check found nothing wrong with comes with the site's own code running
// (`run`), so its pictures, slideshows, animations and videos work as on the website; if that code leaves the copy for the
// site's own address (which can't be shown inside Parley), the copy without its code takes over at once (`plain`). A link
// tapped in it comes back here to open in the Parley browser; a form asks to open the page in the browser, where it works.
//
// Going from one page to the next, the page on screen stays until the next one has drawn, and the next fades in over it, as
// a browser keeps a page until the next is painted: there is never a blank or a placeholder between two pages.
type Layer = { id: number; src: string; ready: boolean };
let layerIds = 0;
function Website({ src, plain, title, onLink, onForm, onWarm }: { src: string; plain: string | null; title: string; onLink: (href: string) => void; onForm: () => void; onWarm: (href: string) => void }) {
  const frames = useRef(new Map<number, HTMLIFrameElement>());
  const [layers, setLayers] = useState<Layer[]>(() => [{ id: ++layerIds, src, ready: false }]);
  // Whether the page's own code has left it (then its plain copy is shown instead).
  const [gaveUp, setGaveUp] = useState<string | null>(null);
  const want = gaveUp === src && plain ? plain : src;
  const top = layers[layers.length - 1];
  if (top && top.src !== want) setLayers((ls) => [...ls.filter((l) => l.ready).slice(-1), { id: ++layerIds, src: want, ready: false }]);
  // Each frame says hello as Parley's copy starts (FRAME_SCRIPT); a frame that loads without having said so has left the copy.
  const hellos = useRef(new Map<number, number>());
  const loads = useRef(new Map<number, number>());
  // A page that has drawn fades in over the one before, which goes once the fade is done.
  const show = (id: number) => {
    setLayers((ls) => (ls.some((l) => l.id === id && !l.ready) ? ls.map((l) => (l.id === id ? { ...l, ready: true } : l)) : ls));
    window.setTimeout(() => setLayers((ls) => (ls.some((l) => l.id < id) ? ls.filter((l) => l.id >= id) : ls)), 240);
  };
  const message = useEffectEvent((e: MessageEvent) => {
    const id = [...frames.current].find(([, el]) => el.contentWindow === e.source)?.[0];
    if (id === undefined) return;
    const d = e.data as { parley?: unknown; href?: unknown } | null;
    if (!d || typeof d !== "object") return;
    if (d.parley === "hello") hellos.current.set(id, (hellos.current.get(id) ?? 0) + 1);
    else if (d.parley === "ready") show(id);
    else if (d.parley === "link" && typeof d.href === "string" && /^https?:\/\//i.test(d.href)) onLink(d.href);
    else if (d.parley === "warm" && typeof d.href === "string" && d.href.length < 4000) onWarm(d.href);
    else if (d.parley === "form") onForm();
  });
  useEffect(() => {
    const on = (e: MessageEvent) => message(e);
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);
  const loaded = (layer: Layer) => {
    const n = (loads.current.get(layer.id) ?? 0) + 1;
    loads.current.set(layer.id, n);
    window.setTimeout(() => {
      // Its code took it somewhere else (or it couldn't be drawn): the copy without the site's code, from the start.
      if ((hellos.current.get(layer.id) ?? 0) < n && layer.src === src && plain && plain !== src) setGaveUp(src);
      else show(layer.id);
    }, 250);
  };
  const anyReady = layers.some((l) => l.ready);
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-white" data-link-website>
      {!anyReady && (
        <div className="absolute inset-0 overflow-hidden bg-surface">
          <Skeleton />
        </div>
      )}
      {layers.map((layer) => (
        <iframe
          key={layer.id}
          ref={(el) => {
            if (el) frames.current.set(layer.id, el);
            else frames.current.delete(layer.id);
          }}
          src={layer.src}
          title={title}
          sandbox="allow-scripts"
          allow="autoplay; fullscreen; picture-in-picture"
          referrerPolicy="no-referrer"
          onLoad={() => loaded(layer)}
          className={cn("absolute inset-0 size-full border-0 bg-white transition-opacity duration-200 ease-out", layer.ready ? "opacity-100" : "pointer-events-none opacity-0")}
        />
      ))}
    </div>
  );
}

// The website itself, live, for a site that lets itself be shown inside another page (lib/server/link-view.ts, framable): it
// runs as in any browser, in a frame of its own origin that can't reach Parley or move Parley's page. Links in it open in it,
// and the Parley browser's back goes back through them (frame-history.ts). Forms work, except on a page the check was unsure
// of. Nothing is sent to the site about where the link came from.
// A thin bar along the bottom edge while the page is on its way. When it has come, the bar runs on to the far end before it
// fades, so the loading is seen to finish rather than just stopping.
function LoadingLine({ busy }: { busy: boolean }) {
  const [was, setWas] = useState(busy);
  const [done, setDone] = useState(false);
  if (was !== busy) {
    setWas(busy);
    setDone(!busy);
  }
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(false), 600);
    return () => window.clearTimeout(id);
  }, [done]);
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 -bottom-px h-[2px] overflow-hidden", busy || done ? "opacity-100" : "opacity-0 transition-opacity duration-300")}>
      {busy && <span className="link-loading-bar absolute inset-y-0 w-1/3 rounded-full bg-foreground/45" />}
      {done && <span className="link-loading-done absolute inset-0 rounded-full bg-foreground/45" />}
    </span>
  );
}

function LiveSite({ src, title, forms, closing, onNav, onLoading }: { src: string; title: string; forms: boolean; closing: boolean; onNav: (nav: FrameHistory | null, depth: number) => void; onLoading: (loading: boolean) => void }) {
  const nav = useRef<FrameHistory | null>(null);
  const report = useEffectEvent((n: FrameHistory | null) => onNav(n, n?.depth() ?? 0));
  const starting = useEffectEvent(() => onLoading(true));
  useEffect(() => {
    const n = trackFrame();
    nav.current = n;
    report(n);
    starting();
    return () => {
      n.release();
      nav.current = null;
      report(null);
    };
  }, [src]);
  // Closing steps back over the site's pages while the frame is still there to take the steps.
  useEffect(() => {
    if (closing) nav.current?.release();
  }, [closing]);
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-white" data-link-live>
      <iframe
        src={src}
        title={title}
        sandbox={`allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation${forms ? " allow-forms" : ""}`}
        allow="fullscreen; picture-in-picture; encrypted-media; autoplay; clipboard-write"
        allowFullScreen
        referrerPolicy="no-referrer"
        onLoad={() => {
          nav.current?.load();
          onNav(nav.current, nav.current?.depth() ?? 0);
          onLoading(false);
        }}
        className="absolute inset-0 size-full border-0 bg-white"
      />
    </div>
  );
}

function SiteLine({ view, extra }: { view: LinkView; extra?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-[13.5px] text-muted-foreground">
      <SiteIcon host={view.host} />
      <span className="truncate font-medium text-foreground/75">{view.site || view.host}</span>
      {extra}
    </div>
  );
}

function Article({ view, onLink }: { view: LinkView; onLink: (href: string) => void }) {
  const { t, lang } = useI18n();
  const published = view.published ? Date.parse(view.published) : NaN;
  const when = Number.isFinite(published) ? new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(published) : "";
  return (
    <article dir={view.dir ?? "auto"} lang={view.lang ?? undefined} className="mx-auto w-full max-w-[680px] px-5 pt-6 pb-12 md:px-8 md:pt-9">
      <SiteLine view={view} extra={view.minutes ? <span className="shrink-0">· {t("thread.browser.readTime", { count: view.minutes })}</span> : null} />
      {view.title && <h1 className="mt-3 text-[27px] leading-[1.17] font-semibold tracking-[-0.022em] text-balance md:text-[31px]">{view.title}</h1>}
      {(view.byline || when) && (
        <p suppressHydrationWarning className="mt-2.5 text-[14px] text-muted-foreground">
          {[view.byline, when].filter(Boolean).join(" · ")}
        </p>
      )}
      {view.image && !hasImage(view.blocks) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revealWhenLoaded} src={view.image} alt="" className="mt-6 aspect-[1.91/1] w-full rounded-[18px] bg-foreground/[0.04] object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
      )}
      <div className="mt-2">{view.blocks && <Blocks nodes={view.blocks} onLink={onLink} />}</div>
    </article>
  );
}

function PageCard({ view, onOpen }: { view: LinkView; onOpen: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col px-5 pt-8 pb-12">
      <div className="overflow-hidden rounded-[22px] bg-card shadow-[0_18px_40px_-26px_rgb(0_0_0/0.5)] ring-1 ring-foreground/[0.06]">
        {view.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revealWhenLoaded} src={view.image} alt="" className="aspect-[1.91/1] w-full bg-foreground/[0.04] object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
        )}
        <div className="px-4 pt-3.5 pb-4">
          <SiteLine view={view} />
          <p className="mt-1.5 text-[17px] leading-snug font-semibold">{view.title || view.host}</p>
          {view.excerpt && <p className="mt-1 line-clamp-3 text-[14px] leading-snug text-muted-foreground">{view.excerpt}</p>}
        </div>
      </div>
      <Button className="mt-5 w-full" onClick={onOpen}>
        <ExternalLink size={17} strokeWidth={1.9} aria-hidden /> {t("thread.browser.openOutside")}
      </Button>
    </div>
  );
}

function Failed({ onRetry, onOpen }: { onRetry: () => void; onOpen: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col items-center px-6 pt-24 pb-12 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-foreground/[0.06] text-muted-foreground">
        <Globe size={28} strokeWidth={1.6} aria-hidden />
      </span>
      <p className="mt-5 text-[18px] font-semibold">{t("thread.browser.failed")}</p>
      <div className="mt-7 flex w-full flex-col gap-2.5">
        <Button className="w-full" onClick={onOpen}>
          <ExternalLink size={17} strokeWidth={1.9} aria-hidden /> {t("thread.browser.openOutside")}
        </Button>
        <Button variant="glass" className="w-full" onClick={onRetry}>
          <RotateCw size={16} strokeWidth={1.9} aria-hidden /> {t("common.tryAgain")}
        </Button>
      </div>
    </div>
  );
}

function Skeleton() {
  const bar = "rounded-full bg-foreground/[0.07] animate-pulse";
  return (
    <div aria-hidden className="mx-auto w-full max-w-[680px] px-5 pt-7 md:px-8 md:pt-9">
      <div className="flex items-center gap-2">
        <span className="size-[18px] animate-pulse rounded-[5px] bg-foreground/[0.07]" />
        <span className={cn(bar, "h-3 w-28")} />
      </div>
      <div className={cn(bar, "mt-4 h-6 w-[88%]")} />
      <div className={cn(bar, "mt-2.5 h-6 w-[62%]")} />
      <div className="mt-7 aspect-[1.91/1] w-full animate-pulse rounded-[18px] bg-foreground/[0.06]" />
      {[96, 100, 91, 97, 70].map((w, i) => (
        <div key={i} className={cn(bar, "mt-4 h-3.5")} style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

function DangerCard({ view, onBack, onShow }: { view: LinkView; onBack: () => void; onShow: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center px-6 pt-16 pb-12 text-center" data-link-danger>
      <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={popSpring} className="grid size-[76px] place-items-center rounded-full bg-(--danger)/12 text-(--danger)">
        <ShieldX size={36} strokeWidth={1.7} aria-hidden />
      </motion.span>
      <h2 className="mt-5 text-[22px] leading-tight font-semibold tracking-[-0.01em]">{t("thread.linkCheck.danger")}</h2>
      <p dir="ltr" className="mt-1 text-[14px] [overflow-wrap:anywhere] text-muted-foreground">{view.host}</p>
      <Reasons signals={view.check.signals} className="mt-7 w-full rounded-[18px] bg-foreground/[0.035] px-4 py-3.5" />
      <Button className="mt-7 w-full" onClick={onBack}>
        {t("thread.linkCheck.goBack")}
      </Button>
      <button type="button" onClick={onShow} className="mt-1.5 h-11 rounded-full px-4 text-[14.5px] text-muted-foreground transition-colors hover:text-foreground">
        {t("thread.browser.showAnyway")}
      </button>
    </div>
  );
}

function CautionBanner({ view, onDetails }: { view: LinkView; onDetails: () => void }) {
  const { t } = useI18n();
  const level = view.check.level === "danger" ? "danger" : "caution";
  const tone = LEVEL_TONE[level];
  const Icon = tone.icon;
  return (
    <button type="button" onClick={onDetails} className={cn("flex w-full shrink-0 items-center gap-2.5 px-4 py-2.5 text-start transition-[filter] active:brightness-95", tone.well)}>
      <Icon size={17} strokeWidth={2} aria-hidden className={cn("shrink-0", tone.ink)} />
      <span className={cn("min-w-0 flex-1 truncate text-[14px] font-semibold", tone.ink)}>{levelTitle(level, t)}</span>
      <ChevronRight size={17} strokeWidth={2} aria-hidden className={cn("shrink-0 opacity-60 rtl:-scale-x-100", tone.ink)} />
    </button>
  );
}

// ----- The check, in front of the person -----

const STEPS = ["address", "route", "page", "reports"] as const;
const STEP_CODES: Record<(typeof STEPS)[number], readonly string[]> = {
  address: ["lookalike", "letters", "number", "app", "userinfo", "address"],
  route: ["short", "leadsTo", "insecure"],
  page: ["fakeLogin", "secrets", "sendsAway", "pageSigns"],
  reports: ["listed", "reported", "young"],
};

function StepMark({ state }: { state: "busy" | "ok" | "warn" | "skip" }) {
  return (
    <span className="relative grid size-6 shrink-0 place-items-center">
      <AnimatePresence initial={false} mode="popLayout">
        {state === "busy" ? (
          <motion.span key="busy" exit={{ opacity: 0, scale: 0.6 }} className="size-[18px] animate-spin rounded-full border-2 border-foreground/15 border-t-foreground/60" />
        ) : (
          <motion.span
            key={state}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={popSpring}
            className={cn(
              "grid size-6 place-items-center rounded-full",
              state === "ok" && "bg-[color-mix(in_oklab,#16a34a_16%,transparent)] text-[color-mix(in_oklab,#15803d_90%,var(--foreground))] dark:text-emerald-300",
              state === "warn" && "bg-(--danger)/14 text-(--danger)",
              state === "skip" && "bg-foreground/[0.06] text-muted-foreground",
            )}
          >
            {state === "ok" ? <Check size={14} strokeWidth={2.6} aria-hidden /> : state === "warn" ? <ShieldAlert size={13} strokeWidth={2.4} aria-hidden /> : <span className="h-[2px] w-2.5 rounded-full bg-current" />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function ScanSheet({
  open,
  mode,
  href,
  loaded,
  onClose,
}: {
  open: boolean;
  // "open": Open in browser was chosen; the check runs, then Open takes it there. "ask": a form on the page was used, which
  // works only in the browser; it asks first. "details": the check, from the address capsule.
  mode: "open" | "ask" | "details";
  href: string;
  loaded: Loaded | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const reduce = usePrefersReducedMotion();
  const view = loaded?.status === "ready" ? loaded.view : null;
  const local = useMemo(() => addressSignals(href), [href]);
  const signals = view ? view.check.signals : local;
  const done = view ? view.check.done : (["address"] as const);
  // The steps tick off one after another as their results are in, never all at once: the check is seen being done.
  const ready = view ? STEPS.length : loaded ? STEPS.length : 1;
  const [shown, setShown] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  // A link already checked ticks off quickly: the check is seen, without waiting on it again.
  const [quick, setQuick] = useState(false);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setShown(0);
      setQuick(!!loaded);
    }
  }
  useEffect(() => {
    if (!open || shown >= ready) return;
    const id = window.setTimeout(() => setShown((n) => n + 1), reduce ? 0 : quick ? 110 : shown === 0 ? 240 : 300);
    return () => window.clearTimeout(id);
  }, [open, shown, ready, reduce, quick]);
  const finished = shown >= STEPS.length && !!loaded;
  const level: LinkLevel = view ? view.check.level : loaded ? verdictOf(local, false) : "unknown";
  const tone = LEVEL_TONE[level];
  const Icon = finished ? tone.icon : ShieldCheck;

  const go = () => {
    onClose();
    openOutside(href);
  };
  // Nothing opens by itself: once the check is done, Open takes the link to the phone's or computer's own browser, and only
  // when it is pressed.

  const stepState = (i: number): "busy" | "ok" | "warn" | "skip" => {
    if (i >= shown) return "busy";
    const step = STEPS[i];
    if (!(done as readonly string[]).includes(step)) return loaded ? "skip" : "busy";
    return signals.some((s) => STEP_CODES[step].includes(s.code) && s.weight >= 2) ? "warn" : "ok";
  };

  return (
    <Sheet open={open} onClose={onClose} title={finished ? levelTitle(level, t) : t("thread.linkCheck.checking")} bare layer="z-[75]" className="md:max-w-[420px]">
      <div className="flex flex-col items-center px-5 pt-2 pb-5 text-center md:px-6 md:pt-5" data-link-scan data-level={finished ? level : "checking"}>
        <div className="relative grid size-[76px] place-items-center">
          {!finished && (
            <span aria-hidden className="absolute inset-0 animate-spin rounded-full [animation-duration:1.1s]" style={{ background: "conic-gradient(from 0deg, transparent 0turn, color-mix(in oklab, var(--foreground) 35%, transparent) 0.25turn, transparent 0.26turn)", mask: "radial-gradient(circle, transparent 33px, #000 34px)", WebkitMask: "radial-gradient(circle, transparent 33px, #000 34px)" }} />
          )}
          <motion.span
            key={finished ? level : "checking"}
            initial={finished ? { scale: 0.55, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={popSpring}
            className={cn("grid size-[62px] place-items-center rounded-full transition-colors duration-300", finished ? tone.well : "bg-foreground/[0.06]", finished ? tone.ink : "text-foreground/70")}
          >
            <Icon size={30} strokeWidth={1.8} aria-hidden />
          </motion.span>
        </div>
        <p className="mt-3.5 text-[19px] leading-snug font-semibold tracking-[-0.01em]" aria-live="polite">
          {finished ? levelTitle(level, t) : t("thread.linkCheck.checking")}
        </p>
        <p dir="ltr" className="mt-0.5 max-w-full truncate text-[13.5px] text-muted-foreground">
          {view?.host ?? safeHost(href)}
        </p>
        <ol className="mt-5 w-full overflow-hidden rounded-[18px] bg-foreground/[0.04] py-1 text-start">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-3 px-4 py-[9px]">
              <StepMark state={stepState(i)} />
              <span className={cn("text-[14.5px] transition-colors duration-200", i < shown ? "text-foreground" : "text-muted-foreground")}>{t(`thread.linkCheck.step.${step}`)}</span>
            </li>
          ))}
        </ol>
        <AnimatePresence initial={false}>
          {finished && (level === "caution" || level === "danger") && shownReasons(signals).length > 0 && (
            <motion.div key="why" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={spring} className="w-full overflow-hidden">
              <Reasons signals={signals} className="pt-4" />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-6 w-full">
          {level === "danger" && finished ? (
            <div className="flex flex-col items-center">
              <Button className="w-full" onClick={onClose}>
                {t("thread.linkCheck.goBack")}
              </Button>
              <button type="button" onClick={go} className="mt-1.5 h-11 rounded-full px-4 text-[14.5px] text-(--danger) transition-opacity hover:opacity-80">
                {t("thread.linkCheck.open")}
              </button>
            </div>
          ) : level === "caution" && finished ? (
            <SheetActions className="w-full">
              <Button variant="glass" onClick={go}>
                {t("thread.linkCheck.open")}
              </Button>
              <Button onClick={onClose}>{t("thread.linkCheck.goBack")}</Button>
            </SheetActions>
          ) : (
            <SheetActions className="w-full">
              <Button variant="glass" onClick={onClose}>
                {mode === "details" ? t("common.close") : t("common.cancel")}
              </Button>
              <Button onClick={go} disabled={!finished}>
                {t("thread.linkSheet.open")}
              </Button>
            </SheetActions>
          )}
        </div>
      </div>
    </Sheet>
  );
}

function safeHost(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

// ----- The browser -----

function StatusIcon({ level, https }: { level: LinkLevel | "checking"; https: boolean }) {
  const mark =
    level === "checking" ? (
      <span className="block size-[13px] animate-spin rounded-full border-[1.8px] border-foreground/15 border-t-foreground/60" />
    ) : level === "safe" ? (
      https ? (
        <Lock size={13} strokeWidth={2.3} className="text-muted-foreground" />
      ) : (
        <LockOpen size={13} strokeWidth={2.3} className="text-muted-foreground" />
      )
    ) : level === "caution" ? (
      <ShieldAlert size={15} strokeWidth={2.1} className={LEVEL_TONE.caution.ink} />
    ) : level === "danger" ? (
      <ShieldX size={15} strokeWidth={2.1} className="text-(--danger)" />
    ) : (
      <ShieldQuestion size={15} strokeWidth={2} className="text-muted-foreground" />
    );
  return (
    <span aria-hidden className="relative grid size-4 shrink-0 place-items-center">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={level} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={popSpring} className="grid place-items-center">
          {mark}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// "split": beside the chat on a wide screen; "cover": over the chat on a phone (both held by ChatsFrame); "full": over any
// screen on a phone, and "panel": a panel over any screen on a computer (both held by LinkBrowserHost).
export type BrowserMode = "split" | "cover" | "full" | "panel";

const SLIDE = springCss(0.42, 0);

export function LinkBrowser({ url, closing, mode, onClose, onGone }: { url: string; closing: boolean; mode: BrowserMode; onClose: () => void; onGone: () => void }) {
  const { t, dir, lang } = useI18n();
  const { toast } = useApp();
  const rtl = dir === "rtl";
  const reduce = usePrefersReducedMotion();
  const pane = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const entered = useRef(false);
  const closeTip = useTooltip(mode === "split" ? t("common.close") : undefined, "end", ["Esc"]);

  // The pages opened in this browser, the newest last. A new link from the chat starts again from it.
  const [stack, setStack] = useState([url]);
  const [lastUrl, setLastUrl] = useState(url);
  const [attempt, setAttempt] = useState(0);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [scan, setScan] = useState<"open" | "ask" | "details" | null>(null);
  if (url !== lastUrl) {
    setLastUrl(url);
    setStack([url]);
    setAttempt(0);
  }
  const current = stack[stack.length - 1];
  const loaded = useView(current, lang, attempt);
  const view = loaded?.status === "ready" ? loaded.view : null;
  const local = useMemo(() => addressSignals(current), [current]);
  const localLevel = verdictOf(local);
  const level: LinkLevel | "checking" = view ? view.check.level : loaded ? verdictOf(local, false) : localLevel === "danger" ? "danger" : "checking";
  const https = (view?.url ?? current).startsWith("https:");
  const host = view?.host ?? safeHost(current);
  // While the next page is on its way, the page before stays on screen, as a browser keeps it, with the bar running above.
  const [kept, setKept] = useState<{ url: string; loaded: Loaded } | null>(null);
  if (loaded && (kept?.url !== current || kept.loaded !== loaded)) setKept({ url: current, loaded });
  const shown = loaded ? { url: current, loaded } : kept;
  const shownView = shown?.loaded.status === "ready" ? shown.loaded.view : null;
  // The live site's own steps back (frame-history.ts), and whether its first page is still loading.
  const nav = useRef<FrameHistory | null>(null);
  const [navDepth, setNavDepth] = useState(0);
  const [liveLoading, setLiveLoading] = useState(false);

  // Each page starts at its top.
  useLayoutEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [shown?.url]);

  // The browser slides in from its side when it comes in and back to it when it goes, on one spring with no give, as a page
  // pushed onto an iPhone's screen does, the screen under it dimming a little as it covers it. Each move starts from where
  // the pane is on screen, so a close in the middle of the slide in turns it round rather than jumping. It reports itself
  // gone when the slide away has finished.
  const shade = useRef<HTMLDivElement>(null);
  const slide = useRef<Animation[]>([]);
  const goneNow = useEffectEvent(() => onGone());
  useLayoutEffect(() => {
    const node = pane.current;
    if (!node) return;
    const away = `translateX(${rtl ? "-100%" : "100%"})`;
    const first = !entered.current;
    entered.current = true;
    const from = first ? away : getComputedStyle(node).transform;
    const dim = shade.current;
    const dimFrom = first ? "0" : dim ? getComputedStyle(dim).opacity : "0";
    for (const a of slide.current) a.cancel();
    slide.current = [];
    if (reduce) {
      node.style.transform = closing ? away : "";
      if (dim) dim.style.opacity = closing ? "0" : "1";
      if (closing) goneNow();
      return;
    }
    const curve = SLIDE;
    const run = node.animate([{ transform: from === "none" ? "translateX(0%)" : from }, { transform: closing ? away : "translateX(0%)" }], { duration: curve.duration, easing: curve.easing, fill: "forwards" });
    slide.current.push(run);
    if (dim) slide.current.push(dim.animate([{ opacity: dimFrom }, { opacity: closing ? "0" : "1" }], { duration: curve.duration * 0.8, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "forwards" }));
    if (closing) run.onfinish = () => goneNow();
  }, [closing, rtl, reduce]);
  // A browser replaced by a new one mid-slide (a link opened as it went) stops its slide, so it can't report the new one gone.
  useEffect(() => () => {
    for (const a of slide.current) a.cancel();
  }, []);
  // Should the slide away be cut short (the tab hidden, the animation dropped), the browser still goes.
  useEffect(() => {
    if (!closing) return;
    const id = window.setTimeout(() => goneNow(), reduce ? 0 : SLIDE.duration + 250);
    return () => window.clearTimeout(id);
  }, [closing, reduce]);
  // Focus moves into the browser as it opens, so the keyboard and a screen reader are where the page is.
  useEffect(() => {
    pane.current?.focus({ preventScroll: true });
  }, []);

  const back = () => {
    if (nav.current?.back()) {
      setNavDepth(nav.current.depth());
      return;
    }
    if (stack.length > 1) setStack((s) => s.slice(0, -1));
    else onClose();
  };
  const push = (href: string) => {
    setStack((s) => [...s, href]);
    setAttempt(0);
  };

  // Escape closes the browser, unless a menu or a sheet over it takes the key.
  const escape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || menu || scan || document.querySelector('[role="dialog"], [role="menu"]')) return;
    onClose();
  });
  useEffect(() => {
    if (closing) return;
    const key = (e: KeyboardEvent) => escape(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [closing]);

  // Copied through the clipboard, or through a selected field where the clipboard isn't offered (a page on a plain http address).
  const copy = () => {
    void copyText(current).then((ok) => toast(ok ? t("channels.feed.linkCopied") : t("common.copyFailed")));
  };
  const report = () => {
    void fetch("/api/link/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: view?.url ?? current }) })
      .then((r) => {
        if (!r.ok) return;
        toast(t("thread.browser.reported"));
        setAttempt((n) => n + 1);
      })
      .catch(() => undefined);
  };
  const items: MenuItem[] = [
    { key: "copy", label: t("channels.feed.copyLink"), icon: Copy, onSelect: copy },
    { key: "open", label: t("thread.browser.openOutside"), icon: ExternalLink, onSelect: () => setScan("open") },
    { key: "report", label: t("thread.browser.report"), icon: Flag, onSelect: report, danger: true, divider: true },
  ];

  // What is on screen: the page shown (the one before, while the next loads).
  const sv = shownView;
  const shownUrl = shown?.url ?? current;
  const held = sv?.check.level === "danger" && revealed !== shownUrl;
  const warned = !!sv && (sv.check.level === "caution" || sv.check.level === "danger");
  // A site that lets itself be held is shown live. One that doesn't shows as Parley's copy of it, as the website draws it;
  // the reading view and the card are for a page that is only an app's shell.
  const holdable = (u: string) => u.startsWith("https:") || (typeof location !== "undefined" && location.protocol === "http:");
  const liveSrc = sv && !held && sv.live && (sv.kind === "article" || sv.kind === "page") && holdable(sv.url) ? sv.url : null;
  const website = sv && !held && !liveSrc && sv.frame && (sv.kind === "article" || sv.kind === "page") ? sv.frame : null;
  // With nothing found, the copy runs the site's own code; a page the check is unsure of shows without it.
  const websiteRun = website && sv && sv.frameRun && (sv.check.level === "safe" || sv.check.level === "unknown") ? sv.frameRun : null;
  const onNav = (n: FrameHistory | null, depth: number) => {
    nav.current = n;
    setNavDepth(depth);
  };
  if (!liveSrc && liveLoading) setLiveLoading(false);
  let body: ReactNode;
  if (!shown) body = <Skeleton />;
  else if (!sv) body = <Failed onRetry={() => setAttempt((n) => n + 1)} onOpen={() => setScan("open")} />;
  else if (held) body = <DangerCard view={sv} onBack={back} onShow={() => setRevealed(shownUrl)} />;
  else {
    const page =
      sv.kind === "article" ? (
        <Article view={sv} onLink={push} />
      ) : sv.kind === "video" && sv.video ? (
        <div className="mx-auto w-full max-w-[760px] px-4 pt-5 pb-12 md:px-7">
          <YouTube id={sv.video} title={sv.title} />
          <SiteLine view={sv} />
          {sv.title && <h1 className="mt-2 text-[21px] leading-snug font-semibold tracking-[-0.01em]">{sv.title}</h1>}
        </div>
      ) : sv.kind === "image" && sv.image ? (
        <div className="grid min-h-full place-items-center p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={revealWhenLoaded} src={sv.image} alt="" className="max-h-[78vh] max-w-full rounded-[16px] object-contain shadow-[0_18px_40px_-24px_rgb(0_0_0/0.5)]" />
        </div>
      ) : sv.kind === "error" ? (
        <Failed onRetry={() => setAttempt((n) => n + 1)} onOpen={() => setScan("open")} />
      ) : (
        <PageCard view={sv} onOpen={() => setScan("open")} />
      );
    body = (
      <>
        {warned && <CautionBanner view={sv} onDetails={() => setScan("details")} />}
        {page}
      </>
    );
  }
  const busy = !loaded || (!!liveSrc && liveLoading);

  const frame =
    mode === "split"
      ? "absolute inset-y-0 end-0 z-40 w-1/2 border-s border-foreground/[0.07]"
      : mode === "panel"
        ? "fixed inset-y-0 end-0 z-[70] w-[min(720px,62vw)] border-s border-foreground/[0.07] shadow-[0_0_60px_-20px_rgb(0_0_0/0.35)]"
        : mode === "cover"
          ? "absolute inset-0 z-40"
          : "fixed inset-0 z-[70]";

  return (
    <>
      {mode !== "split" && (
        <div
          ref={shade}
          aria-hidden
          onClick={mode === "panel" ? onClose : undefined}
          style={{ opacity: 0 }}
          className={cn(
            "inset-0",
            mode === "panel" ? "fixed z-[69] bg-black/20 dark:bg-black/40" : cn("pointer-events-none z-[39] bg-black/[0.16] dark:bg-black/40", mode === "cover" ? "absolute" : "fixed z-[69]"),
          )}
        />
      )}
      <div
        ref={pane}
        tabIndex={-1}
        role="region"
        aria-label={t("thread.browser.check")}
        data-link-browser-pane
        data-level={level}
        className={cn("flex min-h-0 flex-col bg-surface outline-none", frame)}
      >
        <div className="relative flex items-center gap-1 border-b border-foreground/[0.07] px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-3 md:pt-2.5">
          {mode === "split" ? (
            <>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("common.close")}
                {...closeTip.props}
                className="group focus-inset grid size-10 shrink-0 place-items-center rounded-[10px] text-foreground transition-colors hover:bg-foreground/[0.06] active:bg-foreground/[0.1]"
              >
                <PanelGlyph size={24} open={!closing} side="end" chevron="hover" className="rtl:-scale-x-100" />
              </button>
              {closeTip.node}
            </>
          ) : (
            <IconButton tone="ghost" icon={X} label={t("common.close")} onClick={onClose} />
          )}
          <AnimatePresence initial={false}>
            {(stack.length > 1 || navDepth > 0) && (
              <motion.span key="back" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 40 }} exit={{ opacity: 0, width: 0 }} transition={spring} className="overflow-hidden">
                <IconButton tone="ghost" icon={BackChevron} mirror label={t("common.back")} onClick={back} />
              </motion.span>
            )}
          </AnimatePresence>
          <div className="flex min-w-0 flex-1 justify-center px-1">
            <button
              type="button"
              onClick={() => setScan("details")}
              aria-label={`${t("thread.browser.check")}: ${host}`}
              data-link-capsule
              className={cn(
                "inline-flex h-9 max-w-full min-w-0 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[14px] leading-none font-semibold transition-[background-color,transform] duration-200 active:scale-[0.97]",
                level === "danger" ? "bg-(--danger)/12 text-(--danger)" : level === "caution" ? cn(LEVEL_TONE.caution.well) : "bg-foreground/[0.06] hover:bg-foreground/[0.09]",
              )}
            >
              <StatusIcon level={level} https={https} />
              <span dir="ltr" className="truncate">
                {host}
              </span>
            </button>
          </div>
          <IconButton
            tone="ghost"
            icon={MoreHorizontal}
            label={t("common.more")}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: rtl ? r.left : r.right - 264, y: r.bottom + 6 });
            }}
          />
          <LoadingLine busy={busy} />
        </div>
        {liveSrc && sv ? (
          <div className="flex min-h-0 flex-1 flex-col">
            {warned && <CautionBanner view={sv} onDetails={() => setScan("details")} />}
            <LiveSite
              key={`${liveSrc}|${attempt}`}
              src={liveSrc}
              title={sv.title || sv.host}
              forms={sv.check.level === "safe"}
              closing={closing}
              onNav={onNav}
              onLoading={setLiveLoading}
            />
          </div>
        ) : website && sv ? (
          <div className="flex min-h-0 flex-1 flex-col">
            {warned && <CautionBanner view={sv} onDetails={() => setScan("details")} />}
            <Website src={websiteRun ?? website} plain={website} title={sv.title || sv.host} onLink={push} onForm={() => setScan("ask")} onWarm={(href) => warmView(href, lang)} />
          </div>
        ) : (
          <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <motion.div key={`${shownUrl}|${shown ? (sv ? (held ? "held" : "ready") : "failed") : "loading"}`} initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="min-h-full">
              {body}
            </motion.div>
          </div>
        )}
      </div>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} layer="z-[75]" />
      <ScanSheet open={!!scan} mode={scan ?? "details"} href={current} loaded={loaded} onClose={() => setScan(null)} />
    </>
  );
}
