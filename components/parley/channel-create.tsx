"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, Globe2, Lock, Smile } from "lucide-react";
import { checkChannelLink, createChannelAction } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { CHANNEL_DESCRIPTION_MAX, CHANNEL_LINK_MAX, CHANNEL_NAME_MAX, type ChannelVisibility } from "@/lib/channel";
import { cn } from "@/lib/cn";
import { hueFor } from "@/lib/hues";
import type { Id, User } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { lazyPart } from "./lazy";
import { Avatar, Button, FloatField, RadioMark, Sheet, Spinner, StepDots, Unfold, useReduceMotion } from "./ui";
import { EditablePhoto } from "./profile-photo";
import { SearchField } from "./pickers";
import { directChatWith } from "./status-mentions";

const EmojiPanel = lazyPart(() => import("./emoji-panel").then((m) => m.EmojiPanel));
const PAGE = { type: "tween", duration: 0.36, ease: [0.32, 0.72, 0, 1] } as const;
type Refusal = Pick<Failure, "error" | "code" | "vars">;

// Making a channel, a step at a time as Telegram does it: what it is (picture, name, description), who can find it (public,
// with an address of its own, or private), and who to tell about it. Each person picked is sent the channel's link in their
// own chat, so nobody follows anything they didn't choose to.
export function CreateChannel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, dir } = useI18n();
  const reduce = useReduceMotion();
  const [step, setStep] = useState(0);
  const [way, setWay] = useState<1 | -1>(1);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState("");
  const [visibility, setVisibility] = useState<ChannelVisibility>("discoverable");
  const [link, setLink] = useState("");
  const [linkOk, setLinkOk] = useState(true);
  const [picked, setPicked] = useState<User[]>([]);
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Refusal | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setStep(0);
      setWay(1);
      setName("");
      setDescription("");
      setPhoto("");
      setVisibility("discoverable");
      setLink("");
      setLinkOk(true);
      setPicked([]);
      setError(null);
    }
  }
  const router = useRouter();
  const { toast, chat, sync, send } = useApp();
  const { errorText } = useI18n();
  const go = (to: number) => {
    setWay(to > step ? 1 : -1);
    setError(null);
    setStep(to);
  };
  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const made = name.trim();
    const res = await answered(() => createChannelAction({ name, description, visibility, link: visibility === "discoverable" ? link : "", photo: photo.replace(/^\/media\//, "") }));
    if (!res.ok) {
      setBusy(false);
      // Back to the step the refusal is about.
      if (res.code === "channels.linkTaken" || res.code === "channels.linkShape") go(1);
      else if (res.code !== "channels.tooMany") go(0);
      return setError(res);
    }
    const url = `${window.location.origin}${visibility === "discoverable" && link ? `/c/${link}` : `/channels/${res.channelId}`}`;
    for (const u of picked) {
      const to = await directChatWith({ chat, sync }, u.id).catch(() => null);
      if (to?.ok) send(to.chatId, { kind: "text", body: t("channels.create.invite", { name: made, url }), meta: {}, replyToId: null });
    }
    setBusy(false);
    toast(t("channels.create.ready", { name: made }));
    onClose();
    router.push(`/channels/${res.channelId}`);
  };
  const sign = (dir === "rtl" ? -1 : 1) * way;
  const titles = [t("channels.create.title"), t("channels.create.type"), t("info.action.addPeople")];
  const blocked = step === 0 ? !name.trim() : step === 1 ? visibility === "discoverable" && !!link && !linkOk : false;
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.create.title")} className="h-[min(88dvh,700px)] md:h-[min(640px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
      <form
        className="contents"
        onSubmit={(e) => {
          e.preventDefault();
          if (blocked || busy) return;
          if (step < 2) go(step + 1);
          else void submit();
        }}
      >
        <div data-meet-page className="flex shrink-0 items-start gap-3 ps-5 pe-[76px] pt-4 pb-3 md:px-6 md:pe-[80px]">
          <h3 className="min-w-0 flex-1 text-[26px] leading-[1.15] font-bold tracking-[-0.02em]">{titles[step]}</h3>
          <StepDots count={3} at={step} label={t("setup.progress", { step: step + 1, total: 3 })} name={t("channels.create.title")} className="mt-[13px] shrink-0" />
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} custom={sign}>
            <motion.div
              key={step}
              custom={sign}
              variants={{ enter: (s: number) => ({ x: `${100 * s}%` }), center: { x: "0%" }, leave: (s: number) => ({ x: `${-100 * s}%` }) }}
              initial="enter"
              animate="center"
              exit="leave"
              transition={reduce ? { duration: 0 } : PAGE}
              className="scroll-edge absolute inset-0 overflow-y-auto overscroll-contain px-5 pt-1 pb-4 md:px-6"
            >
              {step === 0 && <AboutStep name={name} onName={setName} description={description} onDescription={setDescription} photo={photo} onPhoto={setPhoto} />}
              {step === 1 && <ChannelTypeEditor visibility={visibility} onVisibility={setVisibility} link={link} onLink={setLink} onOk={setLinkOk} />}
              {step === 2 && <PeopleStep picked={picked} onPicked={setPicked} />}
              {error && (
                <p role="alert" className="px-1 pt-3 text-[13.5px] text-(--danger)">
                  {errorText(error)}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div data-sheet-pinned className="flex shrink-0 gap-2.5 px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6">
          {step > 0 && (
            <Button type="button" variant="glass" className="px-6" onClick={() => go(step - 1)}>
              {t("common.back")}
            </Button>
          )}
          <Button type="submit" className="min-w-0 flex-1" disabled={blocked || busy}>
            {busy ? <Spinner size={18} /> : step < 2 ? t("common.next") : t("channels.create.submit")}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}

function AboutStep({ name, onName, description, onDescription, photo, onPhoto }: { name: string; onName: (v: string) => void; description: string; onDescription: (v: string) => void; photo: string; onPhoto: (v: string) => void }) {
  const { t } = useI18n();
  const [emoji, setEmoji] = useState(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  const add = (e: string) => {
    const at = caret.current ?? name.length;
    const next = `${name.slice(0, at)}${e}${name.slice(at)}`;
    if (Array.from(next).length > CHANNEL_NAME_MAX) return;
    caret.current = at + e.length;
    onName(next);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center pt-1 pb-2">
        <EditablePhoto still name={name || "#"} hue={hueFor(name.trim() || "channel")} photo={photo} size={104} canEdit over subject="channel" onSave={onPhoto} />
      </div>
      <FloatField
        id="channel-name"
        inputRef={field}
        value={name}
        onChange={onName}
        maxLength={CHANNEL_NAME_MAX}
        label={t("channels.create.name")}
        dir="auto"
        onFocus={() => setEmoji(false)}
        onSelect={(e) => (caret.current = e.currentTarget.selectionStart)}
        trailing={
          <button
            type="button"
            aria-label={t("thread.composer.emoji")}
            aria-expanded={emoji}
            onClick={() => {
              field.current?.blur();
              setEmoji((v) => !v);
            }}
            className={cn("me-1.5 grid size-10 shrink-0 place-items-center rounded-full transition-colors", emoji ? "bg-foreground/[0.1] text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <Smile size={22} strokeWidth={1.8} />
          </button>
        }
      />
      <AnimatePresence initial={false}>
        {emoji && (
          <Unfold key="emoji" className="overflow-hidden">
            <EmojiPanel onPick={add} />
          </Unfold>
        )}
      </AnimatePresence>
      <FloatField id="channel-description" multiline rows={3} value={description} onChange={onDescription} maxLength={CHANNEL_DESCRIPTION_MAX} label={t("channels.create.description")} dir="auto" />
    </div>
  );
}

// Public or private, and a public channel's own address, checked as it is typed. Also the channel's page's own (channel-info.tsx).
export function ChannelTypeEditor({ visibility, onVisibility, link, onLink, onOk, channelId }: { visibility: ChannelVisibility; onVisibility: (v: ChannelVisibility) => void; link: string; onLink: (v: string) => void; onOk: (ok: boolean) => void; channelId?: string }) {
  const { t, errorText } = useI18n();
  const [checked, setChecked] = useState<{ link: string; refusal: Refusal | null } | null>(null);
  useEffect(() => {
    if (!link) return;
    let live = true;
    const id = window.setTimeout(() => {
      void answered(() => checkChannelLink(link, channelId)).then((res) => {
        if (!live) return;
        setChecked({ link, refusal: res.ok ? null : res });
        onOk(res.ok);
      });
    }, 260);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
    // Asked again only as the link changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, channelId]);
  const now = checked?.link === link ? checked : null;
  const choices = [
    { value: "discoverable" as const, icon: Globe2, title: t("channels.create.public"), text: t("channels.create.publicText") },
    { value: "link" as const, icon: Lock, title: t("channels.create.private"), text: t("channels.create.privateText") },
  ];
  return (
    <div>
      {/* One card as wide as the fields, a choice a line. */}
      <div role="radiogroup" aria-label={t("channels.create.type")} className="overflow-hidden rounded-[24px] glass-tile">
        {choices.map((c, i) => {
          const on = visibility === c.value;
          return (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={on}
              data-channel-type={c.value}
              onClick={() => onVisibility(c.value)}
              className={cn("flex min-h-[64px] w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors duration-fast active:bg-foreground/[0.065]", i > 0 && "shadow-[inset_0_1px_0_rgb(127_122_112/0.14)]")}
            >
              <c.icon size={21} strokeWidth={1.8} aria-hidden className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-[21px] font-semibold">{c.title}</span>
                <span className="block text-[13px] leading-[18px] text-muted-foreground">{c.text}</span>
              </span>
              <RadioMark on={on} group="channel-type" />
            </button>
          );
        })}
      </div>
      <AnimatePresence initial={false}>
        {visibility === "discoverable" && (
          <Unfold key="link" className="overflow-hidden">
            <div className="pt-6">
              <h4 className="pb-2 text-[15px] font-semibold">{t("channels.create.link")}</h4>
              <label data-search-field className="field flex h-[50px] items-center px-5 text-[16px]" dir="ltr">
                <span className="text-muted-foreground">{typeof window === "undefined" ? "" : window.location.host}/c/</span>
                <input
                  value={link}
                  onChange={(e) => {
                    const next = e.target.value.replace(/[^A-Za-z0-9_]/g, "").slice(0, CHANNEL_LINK_MAX);
                    onLink(next);
                    onOk(!next);
                  }}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label={t("channels.create.link")}
                  data-channel-link
                  className="min-w-0 flex-1 bg-transparent outline-none"
                />
                {link && !now && <Spinner size={15} />}
                {now && !now.refusal && <Check size={18} strokeWidth={2.4} className="shrink-0 text-(--live-ink)" aria-hidden />}
              </label>
              <p aria-live="polite" className={cn("px-1 pt-2 text-[13px] leading-snug empty:hidden", now?.refusal ? "text-(--danger)" : "text-muted-foreground")}>
                {now?.refusal ? errorText(now.refusal) : now ? t("channels.create.linkFree", { link }) : null}
              </p>
            </div>
          </Unfold>
        )}
      </AnimatePresence>
    </div>
  );
}

function PeopleStep({ picked, onPicked }: { picked: User[]; onPicked: (list: User[]) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const blocked = new Set<Id>(state.blocked);
  const people = Object.values(state.users)
    .filter((u) => !u.isMe && !blocked.has(u.id) && (!needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle)))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div>
      <SearchField value={q} onChange={setQ} placeholder={t("thread.contactSheet.search")} />
      <ul role="list" className="-mx-2 flex flex-col pt-2">
        {people.map((u) => {
          const on = picked.some((x) => x.id === u.id);
          return (
            <li key={u.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onPicked(on ? picked.filter((x) => x.id !== u.id) : [...picked, u])}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-start transition-colors active:bg-foreground/[0.08]"
              >
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block truncate text-[16px] font-medium">{u.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{u.handle}</bdi></span>
                </span>
                <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-150", on ? "bg-foreground text-background" : "shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_25%,transparent)]")}>
                  {on && <Check size={14} strokeWidth={3} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {people.length === 0 && <p className="px-1 pt-6 text-center text-[14px] text-muted-foreground">{needle ? t("thread.contactSheet.noMatch") : t("thread.contactSheet.empty")}</p>}
    </div>
  );
}
