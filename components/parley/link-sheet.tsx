"use client";

// The popup a link opens through. Every link that leads out of Parley (in a message, on a link preview, anywhere a link is drawn
// in the chat) asks here first: "Are you sure you want to open this?", with the site's own icon, its address, and Open or Cancel.
// A link that looks like a scam says why first, and Cancel is the button that stands out. It is Parley's own sheet, so no
// browser's menu shows before the page does.
import { useEffect, useState, type MouseEvent } from "react";
import { Globe, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { isMapLink, linkRisk, type LinkRisk } from "@/lib/link-check";
import { followLink, inIosBrowser, inPhoneBrowser, openInBrowserSheet } from "@/lib/native/browser";
import { openPage } from "./browser-pane";
import { useI18n } from "./i18n";
import { Button, Sheet, SheetActions } from "./ui";

type Pending = { href: string; risk: LinkRisk | null };
const listeners = new Set<(p: Pending) => void>();

// The host name as people read it (without "www.").
function hostOf(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

// Whether a link leads out of Parley: a web address that isn't one of Parley's own pages, and isn't a map (a map keeps its app).
function leavesParley(href: string): boolean {
  try {
    const url = new URL(href, window.location.href);
    return (url.protocol === "https:" || url.protocol === "http:") && url.origin !== window.location.origin && !isMapLink(url);
  } catch {
    return false;
  }
}

// Offers a link to the popup, which asks first. False when no chat is on screen to show it, so the caller opens it itself.
export function requestLink(href: string): boolean {
  if (listeners.size === 0) return false;
  const risk = linkRisk(href);
  for (const l of listeners) l({ href, risk });
  return true;
}

// For a link's onClick. A link the phone's browser layer already took (defaultPrevented) is left alone.
export function guardLink(e: MouseEvent<HTMLAnchorElement>, href: string): void {
  if (e.defaultPrevented || !leavesParley(href)) return;
  if (!requestLink(href)) return;
  e.preventDefault();
  e.stopPropagation();
}

// Mounted once, in the chat: the popup every outside link opens through. It has no title row or close button: it is pulled up
// by its handle, and goes away by dragging the handle down, tapping outside it, or using Cancel.
export function LinkSheetHost() {
  const { t } = useI18n();
  const [pending, setPending] = useState<Pending | null>(null);
  // Kept while the popup closes, so its words don't vanish under it.
  const [shown, setShown] = useState<Pending | null>(null);
  useEffect(() => {
    const l = (p: Pending) => {
      setPending(p);
      setShown(p);
    };
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  const close = () => setPending(null);
  // The name is read by screen readers only, since the popup draws its own words.
  const name = shown ? (shown.risk ? t("thread.linkCheck.title") : t("thread.linkSheet.question")) : undefined;
  return (
    <Sheet open={!!pending} onClose={close} title={name} bare className="md:max-w-[380px] shadow-[0_24px_50px_-28px_var(--glass-shadow)]!">
      {shown && <LinkBody key={shown.href} link={shown} done={close} />}
    </Sheet>
  );
}

function LinkBody({ link, done }: { link: Pending; done: () => void }) {
  const { t } = useI18n();
  const { href, risk } = link;
  const native = inPhoneBrowser();

  // Open: on the Android phone it rises as a browser sheet over Parley, and on the iPhone and iPad it opens as a pane beside the
  // chat; anywhere else it opens in a new tab. A tap allows either. With no chat screen up to hold the pane, it is followed as usual.
  const open = () => {
    done();
    if (inIosBrowser() && openPage(href)) return;
    if (!native) {
      followLink(href);
      return;
    }
    void openInBrowserSheet(href).then((ok) => {
      if (!ok) followLink(href);
    });
  };

  const why = !risk
    ? ""
    : risk.kind === "lookalike"
      ? t("thread.linkCheck.lookalike", { brand: risk.brand, host: risk.host })
      : risk.kind === "letters"
        ? t("thread.linkCheck.letters")
        : risk.kind === "number"
          ? t("thread.linkCheck.number")
          : risk.kind === "short"
            ? t("thread.linkCheck.short")
            : t("thread.linkCheck.app");

  return (
    <div className="flex flex-col items-center gap-4 px-6 pt-2 pb-6 text-center" data-link-sheet data-link-risky={risk ? "" : undefined}>
      {/* A link with a warning shows the warning here, not the site's icon: the icon would vouch for the link. */}
      {risk ? (
        <>
          <span className="grid size-14 place-items-center rounded-full bg-(--danger)/12 text-(--danger)">
            <ShieldAlert size={26} strokeWidth={1.9} aria-hidden />
          </span>
          <div className="flex flex-col gap-1.5">
            <p className="text-[17px] leading-snug font-semibold">{t("thread.linkCheck.title")}</p>
            <p className="text-[14.5px] leading-relaxed">{why}</p>
            <p className="text-[12.5px] leading-snug text-muted-foreground">{t("thread.linkCheck.note")}</p>
          </div>
        </>
      ) : (
        <>
          <SiteIcon href={href} />
          <p className="text-[17px] leading-snug font-semibold">{t("thread.linkSheet.question")}</p>
        </>
      )}
      <div className="flex max-w-full flex-col items-center gap-1">
        <p dir="ltr" data-link-host className="max-w-full text-[14px] font-medium text-foreground/80 [overflow-wrap:anywhere]">
          {hostOf(href)}
        </p>
        <p dir="ltr" className="line-clamp-2 max-w-full text-[12.5px] leading-snug break-all text-muted-foreground">
          {href}
        </p>
      </div>
      {risk ? (
        <SheetActions className="w-full">
          <Button variant="metal" onClick={done}>
            {t("thread.linkCheck.cancel")}
          </Button>
          <Button variant="glass" onClick={open}>
            {t("thread.linkCheck.open")}
          </Button>
        </SheetActions>
      ) : (
        <SheetActions className="w-full">
          <Button variant="glass" onClick={done}>
            {t("common.cancel")}
          </Button>
          <Button variant="metal" onClick={open}>
            {t("thread.linkSheet.open")}
          </Button>
        </SheetActions>
      )}
    </div>
  );
}

const TILE = "relative grid size-14 place-items-center overflow-hidden rounded-[16px] bg-foreground/[0.06] text-muted-foreground";

// The site's own icon, from the server (app/site-icon). A plain tile while it loads; a globe when the site has none.
function SiteIcon({ href }: { href: string }) {
  const [state, setState] = useState<"loading" | "ready" | "none">("loading");
  let host = "";
  try {
    host = new URL(href).hostname;
  } catch {
    // Not a web address, so there is no icon to show.
  }
  if (!host || state === "none") {
    return (
      <span className={TILE}>
        <Globe size={26} strokeWidth={1.7} aria-hidden />
      </span>
    );
  }
  return (
    <span className={TILE}>
      {/* The picture comes from the server at whatever size the site made it, so Next doesn't resize it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/site-icon?host=${encodeURIComponent(host)}`}
        alt=""
        width={56}
        height={56}
        onLoad={() => setState("ready")}
        onError={() => setState("none")}
        className={cn("absolute inset-0 size-full object-contain p-2.5 transition-opacity duration-200", state === "ready" ? "opacity-100" : "opacity-0")}
      />
    </span>
  );
}
