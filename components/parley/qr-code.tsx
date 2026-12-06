"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { Copy, Ellipsis, Image as ImageIcon, MessageCircle, RotateCw, ScanQrCode, Share2 } from "lucide-react";
import { contactCard, myContactLink, openContactLink } from "@/app/actions";
import type { ContactLinkCard } from "@/lib/server/contact-links";
import { useAppRouter } from "./app-nav";
import { copyToClipboard } from "@/lib/clipboard";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { cn } from "@/lib/cn";
import { ActionMenu, Avatar, Button, IconButton, Segmented, Sheet, ConfirmSheet, usePrefersReducedMotion, type MenuItem, Skeleton } from "./ui";
import { QrPlate } from "./qr-plate";
import { QrScanner, decodeQrImage } from "./link-with-code";

// Settings → QR code, as WhatsApp has it: My code, a QR code of your own contact link (/add/<token>) with your photo and
// name, to share or reset; and Scan code, the camera (or a photo) to read someone else's, which opens their card. The
// link and the rules for it are in lib/server/contact-links.ts. New chat opens the same sheet on Scan code.

type Problem = Pick<Failure, "error" | "code" | "vars">;
export type QrTab = "mine" | "scan";

// The address a scanned code opens, when it is one of Parley's own links on this server: a contact link, a group's
// invite link (with its key after #), a call link, a parent's family code (Settings → Family, components/parley/family.tsx),
// or the older Share contact link. Anything else is not Parley's.
export function parleyPath(text: string): string | null {
  let url: URL;
  try {
    url = new URL(text.trim());
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  const path = url.pathname;
  if (/^\/add\/[A-Za-z0-9_-]{20,64}$/.test(path)) return path;
  if (/^\/join\/[A-Za-z0-9_-]+$/.test(path)) return `${path}${url.hash}`;
  if (/^\/call-link\/[A-Za-z0-9_-]+$/.test(path)) return path;
  const join = url.searchParams.get("join");
  if (path === "/settings/family" && join && /^\d{6}$/.test(join)) return `/settings/family?join=${join}`;
  const q = url.searchParams.get("q");
  if (path === "/new/chat" && q) return `/new/chat?q=${encodeURIComponent(q.slice(0, 64))}`;
  return null;
}

export function QrCodeSheet({ open, onClose, tab = "mine" }: { open: boolean; onClose: () => void; tab?: QrTab }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.qr.title")}>
      <QrBody first={tab} onClose={onClose} />
    </Sheet>
  );
}

function QrBody({ first, onClose }: { first: QrTab; onClose: () => void }) {
  const { t, dir } = useI18n();
  const [tab, setTab] = useState<QrTab>(first);
  const still = usePrefersReducedMotion();
  // Both stay built, so a switch is only a quick slide and fade: no waiting for one to go before the other comes, and My
  // code doesn't load again. The one showing gives the sheet its height (the other lies over it, out of the flow, as it
  // fades), so the sheet fits My code and fits Scan, gliding between the two, rather than keeping the taller one's height
  // and leaving a band of nothing under the shorter. The camera runs only while Scan shows.
  const side = (k: QrTab) => (k === tab ? 0 : (k === "mine" ? -1 : 1) * (dir === "rtl" ? -1 : 1) * 28);
  const panel = (k: QrTab, body: ReactNode) => (
    <motion.div
      key={k}
      role="tabpanel"
      aria-label={t(k === "mine" ? "settings.qr.mine" : "settings.qr.scan")}
      aria-hidden={k !== tab || undefined}
      inert={k !== tab || undefined}
      className={cn("flex min-w-0 flex-col", k !== tab && "pointer-events-none absolute inset-x-0 top-0")}
      initial={false}
      animate={{ opacity: k === tab ? 1 : 0, transform: `translateX(${still ? 0 : side(k)}px)` }}
      transition={{ type: "spring", visualDuration: 0.24, bounce: 0 }}
    >
      {body}
    </motion.div>
  );
  return (
    <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
      <Segmented
        id="qr-tabs"
        label={t("settings.qr.title")}
        value={tab}
        onChange={setTab}
        options={[
          { value: "mine", label: t("settings.qr.mine") },
          { value: "scan", label: t("settings.qr.scan") },
        ]}
      />
      <div className="relative overflow-x-clip">
        {panel("mine", <MyCode />)}
        {panel("scan", <ScanCode active={tab === "scan"} onOpen={onClose} />)}
      </div>
    </div>
  );
}

// The last token this tab saw for each account, so the code shows at once when the sheet opens again; it is checked with
// the server each time.
const known = new Map<string, string>();

function MyCode() {
  const { state, toast } = useApp();
  const { t, dir, errorText } = useI18n();
  const me = state.me;
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [token, setToken] = useState<string | null>(() => known.get(me.id) ?? null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [native] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");

  useEffect(() => {
    let live = true;
    void answered(() => myContactLink(false)).then((res) => {
      if (!live) return;
      if (!res.ok) return setProblem(res);
      known.set(me.id, res.token);
      setToken(res.token);
    });
    return () => {
      live = false;
    };
  }, [me.id]);

  const url = token ? `${window.location.origin}/add/${token}` : null;
  const copy = () => {
    if (url) void copyToClipboard(url).then((ok) => toast(ok ? t("settings.qr.copied") : t("common.copyFailed")));
  };
  const share = () => {
    if (url) void navigator.share({ title: me.name, text: t("settings.qr.shareText", { name: me.name }), url }).catch(() => {});
  };
  const reset = async () => {
    setBusy(true);
    const res = await answered(() => myContactLink(true));
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    known.set(me.id, res.token);
    setToken(res.token);
    toast(t("settings.qr.resetDone"));
  };
  // What you can do with your code is in its … at the top, as the rest of Parley's pages have it: the code itself is all
  // the sheet shows.
  const items: MenuItem[] = [
    { key: "copy", label: t("settings.qr.copyLink"), icon: Copy, onSelect: copy },
    ...(native ? [{ key: "share", label: t("common.share"), icon: Share2, onSelect: share }] : []),
    { key: "reset", label: t("settings.qr.reset"), icon: RotateCw, danger: true, divider: true, onSelect: () => setConfirm(true) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="glass flex flex-col items-center rounded-[28px] px-5 pt-4 pb-5 md:pb-4">
        <div className="flex max-w-full items-center gap-3 self-stretch">
          <Avatar name={me.name} hue={me.hue} photo={me.photo} size={48} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[16.5px] leading-tight font-semibold tracking-tight" dir="auto">
              {me.name}
            </span>
            <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{t("settings.qr.contact")}</span>
          </span>
          <IconButton
            label={t("common.more")}
            icon={Ellipsis}
            tone="bar"
            aria-haspopup="menu"
            disabled={!url || busy}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
            }}
          />
        </div>
        <div className="mt-4 aspect-square w-[min(264px,68vw)] rounded-[24px] p-2 shadow-[0_22px_44px_-24px_rgb(0_0_0/0.5)] ring-1 ring-foreground/10 md:w-[228px]" data-my-qr>
          {url ? (
            <QrPlate value={url} label={t("settings.qr.codeLabel", { name: me.name })} center={<Avatar name={me.name} hue={me.hue} photo={me.photo} size={40} className="!size-full" />} />
          ) : problem ? (
            <p role="alert" className="grid size-full place-items-center px-4 text-center text-[13.5px] leading-relaxed text-(--danger)">
              {errorText(problem)}
            </p>
          ) : (
            <Skeleton kind="block" className="size-full" />
          )}
        </div>
      </div>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
      <ConfirmSheet
        state={confirm ? { title: t("settings.qr.resetTitle"), body: t("settings.qr.resetBody"), label: t("settings.qr.resetAction"), danger: true, run: () => void reset() } : null}
        onClose={() => setConfirm(false)}
      />
    </div>
  );
}

function ScanCode({ active, onOpen }: { active: boolean; onOpen: () => void }) {
  const router = useAppRouter();
  const { sync } = useApp();
  const { t, errorText } = useI18n();
  const [camera, setCamera] = useState(true);
  // Someone's code, read: their card shows here in the scanner's place, with Message. The app isn't left for the link's own
  // page (/add/<token>), which is drawn outside it: going there and back built the whole app again around the new chat,
  // and for a moment the chat it had just made wasn't on the device.
  const [hit, setHit] = useState<{ token: string; card: ContactLinkCard } | null>(null);
  const [opening, setOpening] = useState(false);
  // A new scanner each time it starts again, so the camera is asked for afresh.
  const [round, setRound] = useState(0);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [reading, setReading] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  // The camera stops once it reads a code, so one that isn't Parley's leaves it off until Scan again; a photo leaves it on.
  const found = (text: string, fromCamera: boolean) => {
    const path = parleyPath(text);
    if (!path) {
      if (fromCamera) setCamera(false);
      setProblem(failure("qr.notParley"));
      return;
    }
    const contact = /^\/add\/([A-Za-z0-9_-]{20,64})$/.exec(path);
    if (contact) {
      setCamera(false);
      setProblem(null);
      setReading(true);
      void answered(() => contactCard(contact[1])).then((res) => {
        setReading(false);
        if (!res.ok) return setProblem(res);
        setHit({ token: contact[1], card: res.card });
      });
      return;
    }
    onOpen();
    router.push(path);
  };

  // Message: the chat with them, made if it isn't there yet, and on this device before it opens.
  const message = async () => {
    if (!hit) return;
    setOpening(true);
    setProblem(null);
    const res = await answered(() => openContactLink(hit.token));
    if (!res.ok) {
      setOpening(false);
      return setProblem(res);
    }
    await sync().catch(() => {});
    onOpen();
    router.push(`/chats/${res.chatId}`);
  };

  const fromPhoto = async (picked: File | undefined) => {
    if (!picked) return;
    setProblem(null);
    setReading(true);
    let text: string | null = null;
    try {
      text = await decodeQrImage(picked);
    } catch {
      setReading(false);
      return setProblem(failure("qr.photoUnreadable"));
    }
    setReading(false);
    if (!text) return setProblem(failure("qr.noCode"));
    found(text, false);
  };

  const again = () => {
    setProblem(null);
    setHit(null);
    setCamera(true);
    setRound((n) => n + 1);
  };

  const who = hit?.card.user;
  const first = who?.name.split(" ")[0] ?? "";
  // Why there is no Message button, in the words the server would refuse with (as the link's own page says it).
  const why =
    hit?.card.state === "self"
      ? t("chats.contactLink.self")
      : hit?.card.state === "youBlocked"
        ? t("errors.contacts.youBlocked")
        : hit?.card.state === "unreachable"
          ? t("errors.contacts.unreachable")
          : hit?.card.state === "refused"
            ? t("errors.contacts.messagesRefused", { name: first })
            : null;

  return (
    <div className="flex flex-1 flex-col gap-3.5">
      <div className="mx-auto w-full max-w-[360px]">
        {hit && who ? (
          <div data-scanned-card className="glass flex flex-col items-center rounded-[26px] px-6 pt-7 pb-5 text-center">
            <Avatar name={who.name} hue={who.hue} photo={who.photo} size={84} />
            <p className="mt-4 max-w-full text-[21px] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere]" dir="auto">
              {who.name}
            </p>
            <p className="mt-1 text-[13.5px] text-muted-foreground">
              <bdi dir="ltr">@{who.handle}</bdi>
            </p>
            {who.about && (
              <p className="mt-3 max-w-full text-[14.5px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]" dir="auto">
                {who.about}
              </p>
            )}
            {why && <p className="mt-3.5 text-[14px] leading-relaxed text-muted-foreground">{why}</p>}
            {hit.card.state === "open" && (
              <Button className="mt-6 w-full" disabled={opening} onClick={() => void message()}>
                <MessageCircle size={17} aria-hidden /> {opening ? t("chats.contactLink.opening") : t("chats.contactLink.message")}
              </Button>
            )}
            <Button variant="ghost" className="mt-1.5 w-full" disabled={opening} onClick={again}>
              {t("settings.qr.scanAgain")}
            </Button>
          </div>
        ) : camera && active ? (
          <QrScanner
            key={round}
            hint={t("settings.qr.pointCamera")}
            onFound={(text) => found(text, true)}
            onClose={(p) => {
              setCamera(false);
              if (p) setProblem(failure("qr.cameraUnavailable"));
            }}
          />
        ) : (
          <div className="flex aspect-square w-full flex-col items-center justify-center gap-4 rounded-[26px] bg-foreground/[0.05] ring-1 ring-foreground/[0.06] ring-inset">
            <span className="glass-strong grid size-16 place-items-center rounded-[22px] text-foreground/80">
              <ScanQrCode size={28} strokeWidth={1.5} />
            </span>
            <Button variant="glass" size="sm" onClick={again}>
              {t("settings.qr.scanAgain")}
            </Button>
          </div>
        )}
      </div>
      {problem && (
        <p role="alert" className="rounded-2xl bg-(--danger)/10 px-4 py-3 text-center text-[14px] leading-relaxed text-(--danger)">
          {errorText(problem)}
        </p>
      )}
      <Button variant="glass" className="mt-auto w-full" disabled={reading} onClick={() => file.current?.click()}>
        <ImageIcon size={17} aria-hidden /> {reading ? t("settings.qr.reading") : t("settings.qr.fromPhoto")}
      </Button>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        data-qr-photo
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          void fromPhoto(picked);
        }}
      />
    </div>
  );
}
