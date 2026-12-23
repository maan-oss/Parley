"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Copy, Globe, Link2, RotateCw, Share2, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { mayInGroup } from "@/lib/groups";
import { inviteLinkOf } from "@/lib/e2e/group";
import type { Chat } from "@/lib/types";
import {
  BOARD_COVERS,
  BOARD_LINE_CHARS,
  BOARD_LIST_MAX,
  BOARD_PLACE_CHARS,
  BOARD_TEXT_CHARS,
  BOARD_TITLE_CHARS,
  BOARD_TONES,
  BOARD_URL_CHARS,
  boardItemFrom,
  boardLink,
  cleanUrl,
  defaultCover,
  type BoardItem,
  type BoardKind,
  type BoardMeta,
} from "@/lib/boards";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Button, ConfirmSheet, FloatField, Sheet, Switch, Unfold } from "./ui";
import { CoverSwatch, PlanCover } from "./plan-parts";
import { DateTimeCard } from "./schedule";
import { copyText } from "./call-link-store";
import { addToBoard, editOnBoard, setBoardFace, useGroupBoard } from "./board-live";
import { BOARD_ICONS } from "./board-icons";
import type { BoardEntry } from "./board-live";

// The drawers a group's board opens (board-view.tsx): adding a thing or changing one, and the board's own settings (its cover,
// and for its admins the link that shows it to anyone).

// A drawer that is there from the moment it's asked for and goes away with its own move before it's dropped.
function useClosing(onClose: () => void): [boolean, () => void] {
  const [open, setOpen] = useState(true);
  const close = () => {
    setOpen(false);
    window.setTimeout(onClose, 340);
  };
  return [open, close];
}

const HOUR = 3_600_000;
// A date's starting point: the next whole hour, tomorrow evening when it's late.
function nextHour(now: number): number {
  const d = new Date(now + HOUR);
  d.setMinutes(0, 0, 0);
  if (d.getHours() >= 22 || d.getHours() < 7) {
    d.setDate(d.getDate() + (d.getHours() >= 22 ? 1 : 0));
    d.setHours(18);
  }
  return d.getTime();
}

export function BoardCompose({ chat, kind: firstKind, entry, onClose, onFailed }: { chat: Chat; kind: BoardKind; entry?: BoardEntry; onClose: () => void; onFailed: (code: string) => void }) {
  const { t, format } = useI18n();
  const { state } = useApp();
  const [open, close] = useClosing(onClose);
  const was = entry?.item;
  const [kind, setKind] = useState<BoardKind>(was?.kind ?? firstKind);
  const [title, setTitle] = useState(was?.title ?? "");
  const [text, setText] = useState(was?.text ?? "");
  const [url, setUrl] = useState(was?.url ?? "");
  const [place, setPlace] = useState(was?.place ?? "");
  const [lines, setLines] = useState<string[]>(() => [...(was?.lines ?? []), ""].slice(0, BOARD_LIST_MAX));
  const [opened] = useState(() => Date.now());
  const [when, setWhen] = useState(() => was?.when ?? nextHour(opened));
  const [tone, setTone] = useState(was?.tone ?? (firstKind === "note" ? 1 : 0));
  const [busy, setBusy] = useState(false);
  const [urlTried, setUrlTried] = useState(false);
  const rows = useRef<(HTMLInputElement | null)[]>([]);
  const [focusRow, setFocusRow] = useState<number | null>(null);
  useEffect(() => {
    if (focusRow === null) return;
    rows.current[focusRow]?.focus();
    setFocusRow(null);
  }, [focusRow]);

  const draft: BoardItem | null = boardItemFrom({
    v: 1,
    kind,
    title,
    text,
    url,
    place,
    lines,
    when: kind === "date" ? when : undefined,
    end: kind === "date" && was?.when === when ? was?.end : undefined,
    tone,
  });
  const badUrl = kind === "link" && url.trim() !== "" && !cleanUrl(url);

  const save = async () => {
    if (!draft || busy) return;
    setBusy(true);
    const res = entry ? await editOnBoard(chat, entry.id, draft) : await addToBoard(chat, draft, state.me.id);
    setBusy(false);
    if (!res.ok) return onFailed(res.code);
    close();
  };

  // A list's lines: typing in the last one opens another under it; Return moves to the next (making it when it's the last);
  // deleting into an empty line takes it away.
  const setLine = (i: number, value: string) =>
    setLines((ls) => {
      const next = ls.map((l, j) => (j === i ? value.slice(0, BOARD_LINE_CHARS) : l));
      if (i === next.length - 1 && value.trim() && next.length < BOARD_LIST_MAX) next.push("");
      return next;
    });
  const dropLine = (i: number) => setLines((ls) => (ls.length > 1 ? ls.filter((_, j) => j !== i) : [""]));

  const kinds: BoardKind[] = ["note", "list", "link", "date"];
  return (
    <Sheet open={open} onClose={close} title={entry ? t("groups.board.edit") : t("groups.board.add")}>
      <div className="flex flex-col gap-3.5 px-4 pt-1 pb-[calc(env(safe-area-inset-bottom)+16px)]" data-board-compose>
        {!entry && (
          <div role="radiogroup" aria-label={t("groups.board.add")} className="grid grid-cols-4 gap-2">
            {kinds.map((k) => {
              const Icon = BOARD_ICONS[k];
              const on = k === kind;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setKind(k)}
                  className={cn(
                    "flex h-[64px] min-w-0 flex-col items-center justify-center gap-1 rounded-[18px] text-[12.5px] font-semibold transition-[transform,background-color,color] duration-200 active:scale-[0.95]",
                    on ? "metal" : "glass text-muted-foreground",
                  )}
                  data-board-kind={k}
                >
                  <Icon size={19} strokeWidth={on ? 2.2 : 1.9} aria-hidden />
                  <span className="max-w-full truncate px-1">{t(`groups.board.kind.${k}`)}</span>
                </button>
              );
            })}
          </div>
        )}

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={kind}
            initial={{ opacity: 0, transform: "translateY(8px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            className="flex flex-col gap-3"
          >
            {kind === "note" && (
              <>
                <FloatField id="board-title" label={t("groups.board.field.title")} value={title} onChange={setTitle} maxLength={BOARD_TITLE_CHARS} dir="auto" />
                <FloatField id="board-text" label={t("groups.board.field.text")} value={text} onChange={setText} multiline rows={4} maxLength={BOARD_TEXT_CHARS} dir="auto" />
              </>
            )}
            {kind === "list" && (
              <>
                <FloatField id="board-list" label={t("groups.board.field.listTitle")} value={title} onChange={setTitle} maxLength={BOARD_TITLE_CHARS} dir="auto" />
                <ul className="field flex flex-col rounded-[20px] px-1.5 py-1" aria-label={t("groups.board.kind.list")}>
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-center gap-2 ps-2.5">
                      <span aria-hidden className="size-[17px] shrink-0 rounded-full border-[1.5px] border-foreground/30" />
                      <input
                        ref={(el) => {
                          rows.current[i] = el;
                        }}
                        value={l}
                        onChange={(e) => setLine(i, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            if (i === lines.length - 1 && l.trim() && lines.length < BOARD_LIST_MAX) setLines((ls) => [...ls, ""]);
                            setFocusRow(i + 1);
                          } else if (e.key === "Backspace" && l === "" && lines.length > 1) {
                            e.preventDefault();
                            dropLine(i);
                            setFocusRow(Math.max(0, i - 1));
                          }
                        }}
                        placeholder={i === lines.length - 1 ? t("groups.board.field.line") : undefined}
                        aria-label={t("groups.board.field.line")}
                        enterKeyHint="next"
                        dir="auto"
                        className="h-11 min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-muted-foreground"
                        data-board-row={i}
                      />
                      {l && (
                        <button type="button" onClick={() => dropLine(i)} aria-label={t("groups.board.remove")} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color] hover:bg-foreground/[0.06] active:bg-foreground/[0.08]">
                          <X size={15} strokeWidth={2.2} aria-hidden />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {kind === "link" && (
              <>
                <FloatField
                  id="board-url"
                  label={t("groups.board.field.url")}
                  value={url}
                  onChange={setUrl}
                  onBlur={() => setUrlTried(true)}
                  invalid={urlTried && badUrl}
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={BOARD_URL_CHARS}
                  dir="ltr"
                  trailing={<Link2 size={17} aria-hidden className="me-4 shrink-0 text-muted-foreground" />}
                />
                {urlTried && badUrl && <p role="alert" className="-mt-1.5 px-2 text-[13px] text-(--danger)">{t("groups.board.badUrl")}</p>}
                <FloatField id="board-link-title" label={t("groups.board.field.linkTitle")} value={title} onChange={setTitle} maxLength={BOARD_TITLE_CHARS} dir="auto" />
                <FloatField id="board-link-text" label={t("groups.board.field.about")} value={text} onChange={setText} maxLength={BOARD_TEXT_CHARS} dir="auto" />
              </>
            )}
            {kind === "date" && (
              <>
                <FloatField id="board-date-title" label={t("groups.board.field.whatsOn")} value={title} onChange={setTitle} maxLength={BOARD_TITLE_CHARS} dir="auto" />
                <DateTimeCard value={when} min={Math.min(when, opened - 86_400_000)} max={opened + 2 * 365 * 86_400_000} onChange={setWhen} />
                <FloatField id="board-place" label={t("groups.board.field.place")} value={place} onChange={setPlace} maxLength={BOARD_PLACE_CHARS} dir="auto" />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div role="radiogroup" aria-label={t("groups.board.tone")} className="flex items-center justify-center gap-3 py-1">
          {Array.from({ length: BOARD_TONES }, (_, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={tone === i}
              aria-label={`${t("groups.board.tone")} ${format.number(i + 1)}`}
              onClick={() => setTone(i)}
              style={{ backgroundColor: `var(--board-tone-${i})` }}
              className={cn(
                "size-8 shrink-0 rounded-full transition-[transform,box-shadow] duration-200 active:scale-[0.9]",
                tone === i ? "scale-110 shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]" : "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_16%,transparent)]",
              )}
              data-board-tone={i}
            />
          ))}
        </div>

        <Button onClick={() => void save()} disabled={!draft || busy} className="h-12 w-full text-[15.5px] font-semibold" data-board-save>
          {entry ? t("common.save") : t("groups.board.add")}
        </Button>
      </div>
    </Sheet>
  );
}

// The board's settings: its cover (whoever may edit the group's info), and for its admins whether anyone with its link can
// see it, a Join button on it, and a new link.
export function BoardSettings({ chat, onClose }: { chat: Chat; onClose: () => void }) {
  const { t, format } = useI18n();
  const { state, toast } = useApp();
  const [open, close] = useClosing(onClose);
  const live = useGroupBoard(chat);
  const board = live.status === "ready" ? live.board : null;
  const me = state.me.id;
  const admin = chat.admins.includes(me);
  const mayDress = mayInGroup(chat, me, "editInfo");
  const mayInvite = mayInGroup(chat, me, "addMembers");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const cover = board?.meta?.cover ?? defaultCover(chat.id);
  const link = board ? boardLink(window.location.origin, board.id, board.key) : "";

  // The board's face as the link shows it: the group's name and line as they are now, with this change.
  const meta = (change: Partial<BoardMeta>): BoardMeta => {
    const m = board?.meta;
    const next: BoardMeta = { v: 1, name: chat.name, ...(chat.description ? { about: chat.description } : {}), cover: m?.cover ?? cover, hue: chat.hue, ...(m?.join ? { join: m.join } : {}), ...change };
    if (!next.join) delete next.join;
    return next;
  };
  const run = async (change: { meta?: BoardMeta; open?: boolean; reset?: boolean }) => {
    setBusy(true);
    const res = await setBoardFace(chat, change);
    setBusy(false);
    if (!res.ok) toast(t("groups.board.failed"));
    return res.ok;
  };
  const setJoin = async (on: boolean) => {
    if (!on) return void run({ meta: meta({ join: undefined }) });
    setBusy(true);
    const invite = await inviteLinkOf(chat, false);
    setBusy(false);
    if (!invite.ok) return toast(t("groups.board.failed"));
    void run({ meta: meta({ join: invite.url }) });
  };
  const share = async () => {
    if (typeof navigator.share === "function") return void navigator.share({ title: t("groups.board.shareTitle", { name: chat.name }), url: link }).catch(() => {});
    toast((await copyText(link)) ? t("groups.invite.copied") : t("common.copyFailed"));
  };

  return (
    <>
      <Sheet open={open} onClose={close} title={t("groups.board.settings")}>
        <div className="flex flex-col gap-4 px-4 pt-1 pb-[calc(env(safe-area-inset-bottom)+16px)]" data-board-settings-sheet>
          {mayDress && (
            <section className="flex flex-col gap-3">
              <PlanCover size="card" cover={cover} className="flex h-[112px] items-end gap-3 rounded-[22px] p-3.5 transition-[background] duration-500">
                <span className="line-clamp-2 text-[21px] leading-[1.1] font-bold tracking-[-0.02em] break-words" dir="auto">{chat.name}</span>
              </PlanCover>
              <div role="radiogroup" aria-label={t("groups.board.cover")} className="flex justify-center gap-2.5">
                {Array.from({ length: BOARD_COVERS }, (_, i) => (
                  <CoverSwatch key={i} cover={i} on={cover === i} label={`${t("groups.board.cover")} ${format.number(i + 1)}`} onPick={() => void run({ meta: meta({ cover: i }) })} />
                ))}
              </div>
            </section>
          )}

          {admin && (
            <section className="glass flex flex-col rounded-[22px]" aria-labelledby="board-link-title">
              <div className="flex items-center gap-3 px-4 pt-3.5 pb-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-foreground/[0.06]">
                  <Globe size={18} strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span id="board-link-title" className="block text-[15.5px] font-semibold">{t("groups.board.linkTitle")}</span>
                  <span className="block text-[13px] leading-snug text-muted-foreground">{t("groups.board.linkSwitch")}</span>
                </span>
                <Switch checked={!!board?.open} disabled={busy} onChange={(on) => void run(on ? { open: true, meta: meta({}) } : { open: false })} label={t("groups.board.linkSwitch")} />
              </div>
              <AnimatePresence initial={false}>
                {board?.open && (
                  <Unfold key="link" className="overflow-hidden">
                    <div className="flex flex-col gap-3 px-3 pb-3.5">
                      <div className="field flex items-center gap-2.5 rounded-full py-1.5 ps-4 pe-1.5">
                        <Link2 size={15} className="shrink-0 text-muted-foreground" aria-hidden />
                        <span dir="ltr" className="min-w-0 flex-1 truncate text-start text-[13.5px] select-all" data-board-link-text>{link}</span>
                        <Button size="sm" variant="metal" onClick={async () => toast((await copyText(link)) ? t("groups.invite.copied") : t("common.copyFailed"))} className="shrink-0">
                          <Copy size={14} aria-hidden /> {t("common.copy")}
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="glass" onClick={() => void share()} className="h-11">
                          <Share2 size={16} aria-hidden /> {t("common.share")}
                        </Button>
                        <Button
                          variant="glass"
                          className="h-11"
                          onClick={() =>
                            setConfirm({ title: t("groups.board.newLink"), body: t("groups.board.newLinkBody"), label: t("groups.board.newLink"), run: () => void run({ reset: true }).then((ok) => ok && toast(t("groups.board.newLinkDone"))) })
                          }
                        >
                          <RotateCw size={16} aria-hidden /> {t("groups.board.newLink")}
                        </Button>
                      </div>
                      {mayInvite && (
                        <div className="flex items-center gap-3 rounded-[16px] glass-tile py-2.5 ps-3 pe-2.5">
                          <UserPlus size={17} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
                          <span className="min-w-0 flex-1 text-[14px] leading-snug">{t("groups.board.joinSwitch")}</span>
                          <Switch checked={!!board.meta?.join} disabled={busy} onChange={(on) => void setJoin(on)} label={t("groups.board.joinSwitch")} />
                        </div>
                      )}
                      <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("groups.board.linkNote")}</p>
                    </div>
                  </Unfold>
                )}
              </AnimatePresence>
            </section>
          )}
        </div>
      </Sheet>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
