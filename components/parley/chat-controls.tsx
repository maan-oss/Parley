"use client";

// What a chat's controls need on every screen that lists or shows chats: mute and unmute, Locked chats, and the questions
// before clearing, leaving or deleting a chat. The sheets they open live in chat-sheets.tsx and load the first time one
// opens (fetched once the app is idle, so that is at once), so the chat list doesn't carry them.
import { useAppRouter } from "./app-nav";
import { useEffect, useState, type ComponentProps } from "react";
import { Archive, BellOff, Download, Eraser, Flag, LogOut, Trash2, UserX, VolumeX, type LucideIcon } from "lucide-react";
import { isMuted } from "@/lib/mute";
import type { Chat, Id, State } from "@/lib/types";
import { openLockedChats } from "@/app/actions";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import type { Key } from "@/lib/i18n";
import { lazyPart, useLatch, whenIdle } from "./lazy";
import type * as Sheets from "./chat-sheets";
import { clearChatWithDissolve } from "./clear-chat";

// What else can happen with a report: the person blocks someone, leaves a group, or deletes or clears the chat.
export type ReportThen = "block" | "exit" | "delete" | "clear";

const load = () => import("./chat-sheets");
const LazyMute = lazyPart(() => load().then((m) => m.MuteSheet));
const LazyPin = lazyPart(() => load().then((m) => m.PinSheet));
const LazyShortcuts = lazyPart(() => load().then((m) => m.ShortcutsSheet));
const LazyFeedback = lazyPart(() => load().then((m) => m.FeedbackSheet));
const LazyReport = lazyPart(() => load().then((m) => m.ReportSheet));
const LazyChoice = lazyPart(() => load().then((m) => m.ChoiceSheet));
const LazyExport = lazyPart(() => load().then((m) => m.ExportSheet));

// Fetches the sheets once the screen has settled, so the first one opened shows at once.
export function usePreloadChatSheets() {
  useEffect(() => whenIdle(load), []);
}

// Each sheet is drawn from the first time it opens, and kept after, so it can animate away when it closes.
function MuteSheet(props: ComponentProps<typeof Sheets.MuteSheet>) {
  return useLatch(!!props.chat) ? <LazyMute {...props} /> : null;
}
export function PinSheet(props: ComponentProps<typeof Sheets.PinSheet>) {
  return useLatch(props.open) ? <LazyPin {...props} /> : null;
}
export function ShortcutsSheet(props: ComponentProps<typeof Sheets.ShortcutsSheet>) {
  return useLatch(props.open) ? <LazyShortcuts {...props} /> : null;
}
export function FeedbackSheet(props: ComponentProps<typeof Sheets.FeedbackSheet>) {
  return useLatch(props.open) ? <LazyFeedback {...props} /> : null;
}
export function ReportSheet(props: ComponentProps<typeof Sheets.ReportSheet>) {
  return useLatch(!!props.chat) ? <LazyReport {...props} /> : null;
}
function ChoiceSheet(props: ComponentProps<typeof Sheets.ChoiceSheet>) {
  return useLatch(props.open) ? <LazyChoice {...props} /> : null;
}
function ExportSheet(props: ComponentProps<typeof Sheets.ExportSheet>) {
  return useLatch(!!props.chat) ? <LazyExport {...props} /> : null;
}

export interface Choice {
  key: string;
  icon: LucideIcon;
  title: string;
  text: string;
  // The button's words while this choice is picked.
  action: string;
  danger?: boolean;
  run: () => void;
}

// Opens the mute choices, or unmutes straight away when the chat is muted.
export function useMuteToggle() {
  const { act, toast } = useApp();
  const { t } = useI18n();
  const [target, setTarget] = useState<Chat | null>(null);
  const toggle = (chat: Chat) => {
    if (isMuted(chat)) {
      act({ type: "chat", chatId: chat.id, patch: { mutedUntil: 0 } });
      toast(t("info.mute.unmuted"));
    } else setTarget(chat);
  };
  // The sheet itself, whatever the chat's state: it has Off among its choices (a chat's info opens it this way).
  const choose = (chat: Chat) => setTarget(chat);
  return { toggle, choose, sheet: <MuteSheet chat={target} onClose={() => setTarget(null)} /> };
}

export function MuteMark({ chat, left }: { chat: Chat; left: string | null }) {
  const { t } = useI18n();
  return (
    <span className="flex shrink-0 items-center gap-0.5 text-muted-foreground" aria-label={left ? t("info.mute.markLeft", { left }) : t("info.mute.mark")} title={left ? t("info.mute.markLeftTitle", { left }) : t("info.mute.mark")} data-muted={chat.mutedUntil === "always" ? "always" : "timed"}>
      <BellOff size={13} aria-hidden />
      {left && <span className="text-[11px] font-medium tabular-nums" aria-hidden>{left}</span>}
    </span>
  );
}

// Asks for the PIN, then opens Locked chats on this screen.
export function useOpenLocked() {
  const { setLockedOpen, setListView } = useApp();
  const { t } = useI18n();
  const router = useAppRouter();
  const [asking, setAsking] = useState<null | { go: boolean }>(null);
  const reveal = (go: boolean) => {
    setLockedOpen(true);
    setListView("locked");
    if (go) router.push("/chats");
  };
  return {
    ask: (go = false) => setAsking({ go }),
    sheet: (
      <PinSheet
        open={!!asking}
        onClose={() => setAsking(null)}
        title={t("chats.locked")}
        steps={[{ key: "pin", title: t("info.pin.enter") }]}
        submitLabel={t("info.pin.openLocked")}
        onSubmit={({ pin }) => openLockedChats(pin)}
        onDone={() => reveal(!!asking?.go)}
      />
    ),
  };
}

type Decision = "clear" | "exit" | "delete";

// Everything a chat's info (and the chat list) asks before a step that can't be undone. Call clear, exit, remove,
// report or exportChat with the chat; render `sheets` once. `onGone` runs after a chat is deleted, to leave its screen.
export function useChatDecisions({ onGone }: { onGone?: (chat: Chat) => void } = {}) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const mute = useMuteToggle();
  const [ask, setAsk] = useState<{ kind: Decision; chatId: Id } | null>(null);
  const [report, setReport] = useState<{ chatId: Id; then: ReportThen | null } | null>(null);
  const [exporting, setExporting] = useState<{ chatId: Id; thenClear: boolean } | null>(null);
  const find = (id: Id | undefined) => (id ? (state.chats.find((c) => c.id === id) ?? null) : null);
  const askChat = find(ask?.chatId);
  const reportChat = find(report?.chatId);
  const exportChat = find(exporting?.chatId);

  // A group is left before it's removed, so it doesn't come back with the next message.
  const removeChat = (chat: Chat) => {
    if (chat.kind !== "direct" && !chat.exited) act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
    act({ type: "remove", chatId: chat.id });
    toast(t("info.delete.done"));
    onGone?.(chat);
  };
  // Several chats at once (the chat list's select mode): the same steps for each, with one line saying how many went.
  const removeMany = (chats: Chat[]) => {
    for (const chat of chats) {
      if (chat.kind !== "direct" && !chat.exited) act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
      act({ type: "remove", chatId: chat.id });
      onGone?.(chat);
    }
    if (chats.length) toast(t("chats.select.deleted", { count: chats.length }));
  };
  const archive = (chat: Chat): Choice => ({
    key: "archive",
    icon: Archive,
    title: t("info.decide.archive"),
    text: t("info.decide.archiveText"),
    action: t("info.decide.archiveAction"),
    run: () => {
      act({ type: "chat", chatId: chat.id, patch: { archived: true } });
      toast(t("info.decide.archived"));
    },
  });
  const reportChoice = (chat: Chat, then: ReportThen, title: Key, text: Key): Choice => ({
    key: "report",
    icon: Flag,
    title: t(title),
    text: t(text),
    action: t("info.decide.continue"),
    danger: true,
    run: () => setReport({ chatId: chat.id, then }),
  });

  const sheetFor = (kind: Decision, chat: Chat): { title: string; intro?: string; choices: Choice[] } => {
    const partner = partnerIn(chat, state);
    const first = partner?.name.split(" ")[0] ?? chat.name;
    const self = chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id);
    const isGroup = chat.kind !== "direct";
    const canReport = !self;
    if (kind === "clear") {
      const hasMessages = (state.messages[chat.id] ?? []).length > 0;
      return {
        title: t("info.clear.title"),
        intro: t("info.clear.intro"),
        choices: [
          {
            key: "clear",
            icon: Eraser,
            title: t("info.clear.all"),
            text: t("info.clear.allText"),
            action: t("info.clear.action"),
            danger: true,
            // The messages dissolve on the open chat first (clear-chat.ts), then the chat is cleared.
            run: () =>
              clearChatWithDissolve(chat.id, () => {
                act({ type: "clear", chatId: chat.id });
                toast(t("info.clear.done"));
              }),
          },
          ...(!chat.advancedPrivacy && hasMessages
            ? [{ key: "export", icon: Download, title: t("info.clear.exportFirst"), text: t("info.clear.exportFirstText"), action: t("info.decide.continue"), run: () => setExporting({ chatId: chat.id, thenClear: true }) }]
            : []),
          ...(chat.archived || chat.locked ? [] : [archive(chat)]),
          ...(canReport ? [reportChoice(chat, "clear", "info.clear.report", "info.clear.reportText")] : []),
        ],
      };
    }
    if (kind === "exit") {
      // The last admin leaving hands the group to whoever has been in it longest. Say who, before they go.
      const heir = chat.kind === "group" && chat.admins.includes(state.me.id) && chat.admins.filter((a) => chat.memberIds.includes(a)).length === 1 ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
      const heirName = heir ? state.users[heir]?.name.split(" ")[0] : undefined;
      const intro = heir ? (heirName ? t("info.exit.bodyHeir", { name: heirName }) : t("info.exit.bodyHeirUnknown")) : t("info.exit.body");
      const exit = () => {
        act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
        toast(t("info.exit.done", { name: chat.name }));
      };
      return {
        title: t("info.exit.title"),
        intro,
        choices: [
          { key: "exit", icon: LogOut, title: t("info.exit.action"), text: t("info.exit.onlyText"), action: t("info.exit.action"), danger: true, run: exit },
          ...(chat.kind === "group"
            ? [
                {
                  key: "exitQuiet",
                  icon: VolumeX,
                  title: t("info.exit.quiet"),
                  text: t("info.exit.quietText"),
                  action: t("info.exit.quietAction"),
                  danger: true,
                  run: () => {
                    act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null, quiet: true });
                    toast(t("info.exit.done", { name: chat.name }));
                  },
                },
              ]
            : []),
          { key: "exitDelete", icon: Trash2, title: t("info.exit.delete"), text: t("info.exit.deleteText"), action: t("info.exit.delete"), danger: true, run: () => removeChat(chat) },
          reportChoice(chat, "exit", "info.exit.report", "info.exit.reportText"),
          ...(isMuted(chat) ? [] : [{ key: "mute", icon: BellOff, title: t("info.exit.mute"), text: t("info.exit.muteText"), action: t("info.exit.muteAction"), run: () => mute.toggle(chat) }]),
        ],
      };
    }
    // Delete.
    if (isGroup) {
      return {
        title: chat.exited ? t("info.delete.title") : t("info.delete.groupTitle"),
        choices: [
          { key: "delete", icon: Trash2, title: chat.exited ? t("chats.row.delete") : t("info.delete.groupAction"), text: chat.exited ? t("info.delete.exitedText") : t("info.delete.groupBody"), action: chat.exited ? t("chats.row.delete") : t("info.delete.groupAction"), danger: true, run: () => removeChat(chat) },
          reportChoice(chat, "delete", chat.exited ? "info.delete.report" : "info.delete.groupReport", chat.exited ? "info.delete.reportText" : "info.delete.groupReportText"),
          ...(chat.archived || chat.locked ? [] : [archive(chat)]),
        ],
      };
    }
    const blocked = !!partner && state.blocked.includes(partner.id);
    return {
      title: t("info.delete.title"),
      choices: [
        { key: "delete", icon: Trash2, title: t("chats.row.delete"), text: self ? t("info.delete.selfText") : t("info.delete.onlyText", { name: first }), action: t("chats.row.delete"), danger: true, run: () => removeChat(chat) },
        ...(partner && !blocked
          ? [
              {
                key: "block",
                icon: UserX,
                title: t("info.delete.block"),
                text: t("info.delete.blockText", { name: first }),
                action: t("info.delete.block"),
                danger: true,
                run: () => {
                  act({ type: "block", userId: partner.id, value: true });
                  removeChat(chat);
                },
              },
            ]
          : []),
        ...(canReport ? [reportChoice(chat, "delete", "info.delete.report", "info.delete.reportText")] : []),
        ...(chat.archived || chat.locked ? [] : [archive(chat)]),
      ],
    };
  };
  const open = ask && askChat ? sheetFor(ask.kind, askChat) : null;

  return {
    clear: (chat: Chat) => setAsk({ kind: "clear", chatId: chat.id }),
    exit: (chat: Chat) => setAsk({ kind: "exit", chatId: chat.id }),
    remove: (chat: Chat) => setAsk({ kind: "delete", chatId: chat.id }),
    removeMany,
    report: (chat: Chat) => setReport({ chatId: chat.id, then: null }),
    exportChat: (chat: Chat) => setExporting({ chatId: chat.id, thenClear: false }),
    sheets: (
      <>
        <ChoiceSheet open={!!open} title={open?.title ?? ""} intro={open?.intro} choices={open?.choices ?? []} onClose={() => setAsk(null)} />
        <ReportSheet chat={reportChat} then={report?.then ?? null} onClose={() => setReport(null)} onGone={removeChat} />
        <ExportSheet chat={exportChat} thenClear={!!exporting?.thenClear} onClose={() => setExporting(null)} />
        {mute.sheet}
      </>
    ),
  };
}

// The one-to-one partner of a chat, or undefined in a group and in Message yourself.
export function partnerIn(chat: Chat, state: State) {
  if (chat.kind !== "direct") return undefined;
  const id = chat.memberIds.find((m) => m !== state.me.id);
  return id ? state.users[id] : undefined;
}
