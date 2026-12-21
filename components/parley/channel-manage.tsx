"use client";

// Settings → Chats → Your channels: every channel this person owns or helps run, each opening a sheet to manage it from here
// without finding it first: who can find it, its statistics, a poll, comments, and, for its owner, clearing its posts and
// deleting it.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, ChevronRight, Eraser, Eye, ListChecks, MessageSquare, Radio, Trash2 } from "lucide-react";
import { clearChannelPosts, deleteChannelAction, managedChannels, setChannelComments, setChannelVisibility } from "@/app/channel-actions";
import { answered } from "@/lib/i18n/errors";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Sheet } from "./ui";

type Managed = { id: string; name: string; hue: number; role: "owner" | "admin"; followers: number; visibility: string; comments: boolean };

export function ManagedChannelsRow({ Row }: { Row: (p: { icon: typeof Radio; title: string; subtitle?: string; onClick?: () => void }) => React.ReactNode }) {
  const { t, format } = useI18n();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Managed[] | null>(null);
  const load = () =>
    void answered(() => managedChannels()).then((r) => {
      if (r.ok) setList(r.channels);
    });
  useEffect(load, []);
  if (!list?.length) return null;
  return (
    <>
      {Row({ icon: Radio, title: t("settings.chats.yourChannels"), subtitle: t("settings.chats.yourChannelsCount", { count: format.number(list.length) }), onClick: () => setOpen(true) })}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("settings.chats.yourChannels")}>
        <ul role="list" className="flex flex-col px-3 pb-6" data-managed-channels>
          {list.map((c) => (
            <ChannelRow key={c.id} c={c} onChanged={load} />
          ))}
        </ul>
      </Sheet>
    </>
  );
}

function ChannelRow({ c, onChanged }: { c: Managed; onChanged: () => void }) {
  const { t, format, errorText } = useI18n();
  const { toast } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState<"clear" | "delete" | null>(null);
  const owner = c.role === "owner";
  const run = async (f: () => Promise<{ ok: boolean }>, done: string) => {
    const r = await answered(f as never);
    if (!(r as { ok: boolean }).ok) return toast(errorText(r as never));
    toast(done);
    onChanged();
  };
  const go = (path: string) => {
    setOpen(false);
    router.push(path);
  };
  const item = "flex h-14 w-full items-center gap-3 rounded-2xl px-3 text-start text-[15.5px] font-medium transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.08] disabled:opacity-40";
  return (
    <li>
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.05]" data-managed-channel={c.id}>
        <Avatar name={c.name} hue={c.hue} size={44} />
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block truncate text-[15.5px] font-semibold">
            {c.name}
          </span>
          <span className="block truncate text-[13px] text-muted-foreground">
            {owner ? t("settings.chats.channelOwner") : t("settings.chats.channelAdmin")} · {t("settings.chats.channelFollowers", { count: format.number(c.followers) })}
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted-foreground rtl:-scale-x-100" aria-hidden />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={c.name} layer="z-[60]">
        <div className="flex flex-col px-3 pb-6" data-channel-manage={c.id}>
          <button type="button" className={item} disabled={!owner} onClick={() => void run(() => setChannelVisibility(c.id, c.visibility === "discoverable" ? "link" : "discoverable"), t("settings.chats.channelSaved"))} data-channel-visibility>
            <Eye size={19} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block">{t("settings.chats.channelType")}</span>
              <span className="block text-[13px] font-normal text-muted-foreground">{c.visibility === "discoverable" ? t("channels.create.discoverable") : t("channels.create.linkOnly")}</span>
            </span>
          </button>
          <button type="button" className={item} onClick={() => go(`/channels/${c.id}?insights=1`)} data-channel-stats>
            <BarChart3 size={19} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />
            {t("settings.chats.channelStats")}
          </button>
          <button type="button" className={item} onClick={() => go(`/channels/${c.id}?compose=poll`)} data-channel-poll>
            <ListChecks size={19} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />
            {t("settings.chats.channelPoll")}
          </button>
          <button type="button" className={item} disabled={!owner} onClick={() => void run(() => setChannelComments(c.id, !c.comments), t("settings.chats.channelSaved"))} data-channel-comments>
            <MessageSquare size={19} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block">{t("settings.chats.channelPermissions")}</span>
              <span className="block text-[13px] font-normal text-muted-foreground">{c.comments ? t("settings.chats.channelCommentsOn") : t("settings.chats.channelCommentsOff")}</span>
            </span>
          </button>
          {owner && (
            <>
              <button type="button" className={`${item} text-(--danger)`} onClick={() => setSure("clear")} data-channel-clear>
                <Eraser size={19} strokeWidth={1.9} aria-hidden />
                {t("settings.chats.channelClear")}
              </button>
              <button type="button" className={`${item} text-(--danger)`} onClick={() => setSure("delete")} data-channel-delete>
                <Trash2 size={19} strokeWidth={1.9} aria-hidden />
                {t("settings.chats.channelDelete")}
              </button>
            </>
          )}
        </div>
      </Sheet>
      <Sheet open={sure !== null} onClose={() => setSure(null)} title={sure === "delete" ? t("settings.chats.channelDeleteTitle", { name: c.name }) : t("settings.chats.channelClearTitle")} layer="z-[70]">
        <div className="flex flex-col gap-3 px-5 pb-6">
          <p className="text-[15px] leading-snug text-muted-foreground">{sure === "delete" ? t("settings.chats.channelDeleteText") : t("settings.chats.channelClearText")}</p>
          <button
            type="button"
            className="h-12 rounded-full bg-(--danger) text-[15.5px] font-semibold text-white transition-transform active:scale-[0.98]"
            onClick={() => {
              const what = sure;
              setSure(null);
              setOpen(false);
              if (what === "delete") void run(() => deleteChannelAction(c.id), t("settings.chats.channelDeleted"));
              else void run(() => clearChannelPosts(c.id), t("settings.chats.channelCleared"));
            }}
            data-channel-sure
          >
            {sure === "delete" ? t("settings.chats.channelDelete") : t("settings.chats.channelClear")}
          </button>
        </div>
      </Sheet>
    </li>
  );
}
