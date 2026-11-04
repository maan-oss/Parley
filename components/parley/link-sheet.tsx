"use client";

// The sheet a link opens through. Every link that leads out of Parley (in a message, on a link preview, anywhere a link is drawn
// in the chat) asks here first: what it is, its real address, a warning when it looks like a scam, and what to do with it.
// Open (the phone's browser sheet over Parley in the Android app, a new tab elsewhere), Open in browser (the phone's own browser,
// Android only), Copy link, and Share where the device has it. It is drawn with Parley's own sheet, rows and cards, so no
// browser's menu shows before the page does.
import { useEffect, useState, type MouseEvent } from "react";
import { Check, Copy, ExternalLink, Globe, Share2, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { isMapLink, linkRisk, type LinkRisk } from "@/lib/link-check";
import { followLink, inPhoneBrowser, openInBrowserSheet, openInPhoneBrowser } from "@/lib/native/browser";
import { useI18n } from "./i18n";
import { Button, Row, SHEET_CARD, Sheet, SheetActions } from "./ui";

// What a tap knows about a link besides its address: a link preview's page title and site, when it has them.
export type LinkMeta = { title?: string; site?: string };
type Pending = { href: string; risk: LinkRisk | null; meta: LinkMeta };
const listeners = new Set<(p: Pending) => void>();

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

// Offers a link to the sheet, which asks first. False when no chat is on screen to show it, so the caller opens it itself.
export function requestLink(href: string, meta: LinkMeta = {}): boolean {
  if (listeners.size === 0) return false;
  const risk = linkRisk(href);
  for (const l of listeners) l({ href, risk, meta });
  return true;
}

// For a link's onClick. A link the phone's browser layer already took (defaultPrevented) is left alone.
export function guardLink(e: MouseEvent<HTMLAnchorElement>, href: string, meta?: LinkMeta): void {
  if (e.defaultPrevented || !leavesParley(href)) return;
  if (!requestLink(href, meta)) return;
  e.preventDefault();
  e.stopPropagation();
}

// Mounted once, in the chat: the sheet every outside link opens through.
export function LinkSheetHost() {
  const { t } = useI18n();
  const [pending, setPending] = useState<Pending | null>(null);
  // Kept while the sheet closes, so its words don't vanish under it.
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
  // The title names the site, so the sheet says where the link goes first; a risky link says why it's checked instead.
  const title = shown?.risk ? t("thread.linkCheck.title") : shown ? hostOf(shown.href) : undefined;
  return (
    <Sheet open={!!pending} onClose={() => setPending(null)} title={title}>
      {shown && <LinkBody link={shown} done={() => setPending(null)} />}
    </Sheet>
  );
}

function LinkBody({ link, done }: { link: Pending; done: () => void }) {
  const { t } = useI18n();
  const { href, risk, meta } = link;
  const host = hostOf(href);
  const native = inPhoneBrowser();
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  // Open: on the phone it rises as a browser sheet over Parley; anywhere else it opens in a new tab. A tap allows either.
  const open = () => {
    done();
    if (!native) {
      followLink(href);
      return;
    }
    void openInBrowserSheet(href).then((ok) => {
      if (!ok) followLink(href);
    });
  };
  const outside = () => {
    done();
    void openInPhoneBrowser(href).then((ok) => {
      if (!ok) followLink(href);
    });
  };
  const share = () => {
    // The device's own share sheet. Cancelling it is not an error.
    void navigator.share({ url: href, title: meta.title ?? host }).catch(() => {});
    done();
  };
  const copy = () => void copyToClipboard(href).then((ok) => ok && setCopied(true));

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
    <div className="flex flex-col gap-3 px-5 pt-0.5 pb-6" data-link-sheet data-link-risky={risk ? "" : undefined}>
      {risk && (
        <div className="flex items-start gap-3 rounded-[20px] bg-(--danger)/10 px-4 py-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--danger)/12 text-(--danger)">
            <ShieldAlert size={19} strokeWidth={1.9} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[14.5px] leading-relaxed">{why}</p>
            <p className="mt-1.5 text-[12.5px] leading-snug text-muted-foreground">{t("thread.linkCheck.note")}</p>
          </div>
        </div>
      )}
      <div className={cn(SHEET_CARD, "px-4 py-3.5")}>
        {meta.title && <p className="text-[15px] leading-snug font-semibold [overflow-wrap:anywhere]">{meta.title}</p>}
        <p dir="ltr" data-link-host className={cn("flex items-center gap-1.5 text-[13.5px] font-medium text-foreground/80", meta.title && "mt-1")}>
          <Globe size={14} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{host}</span>
        </p>
        <p dir="ltr" className="mt-2 text-[12.5px] leading-snug break-all text-muted-foreground">
          {href}
        </p>
      </div>
      <div className={cn(SHEET_CARD, "divide-y divide-foreground/[0.07]")}>
        {native && <Row icon={ExternalLink} title={t("thread.linkSheet.browser")} onClick={outside} chevron={false} />}
        <Row icon={copied ? Check : Copy} title={t("calls.link.copy")} value={copied ? t("common.copied") : undefined} onClick={copy} chevron={false} />
        {canShare && <Row icon={Share2} title={t("calls.link.share")} onClick={share} chevron={false} />}
      </div>
      {risk ? (
        <SheetActions>
          <Button variant="metal" onClick={done}>
            {t("thread.linkCheck.cancel")}
          </Button>
          <Button variant="glass" onClick={open}>
            {t("thread.linkCheck.open")}
          </Button>
        </SheetActions>
      ) : (
        <Button variant="metal" className="w-full" onClick={open}>
          {t("thread.linkSheet.open")}
        </Button>
      )}
    </div>
  );
}
