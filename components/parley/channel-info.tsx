"use client";

import { GlassRange } from "./glass-controls";
import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Archive, BarChart3, Bell, BellOff, CalendarDays, Check, ChevronDown, CirclePlus, Ellipsis, Eraser, Flag, Globe2, Link2, Lock, LogOut, MessageCircle, MessageSquareWarning, Minus, Pencil, PenLine, Plus, QrCode, Search, Share, ShieldCheck, Timer, TimerReset, Trash2, UserMinus, UserPlus, Users, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { HERO_KEY, ProfileHero } from "./settings-hero";
import { HeroMorphPage, type HeroFrom } from "./morph-page";
import { qrShape } from "@/lib/qr-shape";
import { cn } from "@/lib/cn";
import { channelAdmins, channelSubscribers, editChannelAction, findChannelFollowers, removeChannelSubscriber, setChannelAdmin, setChannelComments, setChannelKeep, setChannelSlow, setChannelVisibility } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { CHANNEL_ADMINS_MAX, CHANNEL_DESCRIPTION_MAX, CHANNEL_KEEP, CHANNEL_KEEP_MAX_DAYS, CHANNEL_NAME_MAX, CHANNEL_SLOW, CHANNEL_STAFF, canPost, type ChannelStaff, type ChannelInfo, type ChannelPerson, type ChannelPost, type ChannelView } from "@/lib/channel";
import { copyToClipboard } from "@/lib/clipboard";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, BackChevron, Button, ConfirmSheet, FitText, FloatField, Group, IconButton, Row, Sheet, Spinner, Switch, Skeleton, useLayer, type MenuItem } from "./ui";
import { PickerSheet, SearchField } from "./pickers";
import { AssistantBadge } from "./assistant-badge";
import { ChannelAvatar, LinkedText } from "./channel-parts";
import { ChannelTypeEditor } from "./channel-create";
import { EditablePhoto } from "./profile-photo";
import { shareNextWith } from "./status-share";
import { useAppRouter } from "./app-nav";

type Channel = ChannelView["channel"];

// The address people are given: the short public one when the channel has it.
export function channelUrl(c: { id: string; link?: string }): string {
  return typeof window === "undefined" ? "" : `${window.location.origin}${c.link ? `/c/${c.link}` : `/channels/${c.id}`}`;
}
// A length of time in the reader's own words: "30 sec", "1 day", "3 weeks".
function spanText(seconds: number, locale: string, unitDisplay: "short" | "long" = "long"): string {
  const [n, unit] =
    seconds >= 86_400
      ? seconds % (30 * 86_400) === 0
        ? [seconds / (30 * 86_400), "month"]
        : seconds % (7 * 86_400) === 0
          ? [seconds / (7 * 86_400), "week"]
          : [seconds / 86_400, "day"]
      : seconds >= 3600
        ? [seconds / 3600, "hour"]
        : seconds >= 60
          ? [seconds / 60, "minute"]
          : [seconds, "second"];
  return new Intl.NumberFormat(locale, { style: "unit", unit: String(unit), unitDisplay }).format(Number(n));
}

type Ask = "unfollow" | "report" | "clear" | "delete";

// A channel's page. Its header's picture and name go up into it (morph-page.tsx), under floating keys: back, and its QR code
// with ⋯ beside it. Then what you can do with it, what it is about, and, for the people who run it, who follows and helps, and
// how it works. Editing it, clearing it, deleting it, reporting it and leaving it are under ⋯.
export function ChannelPage(props: PageProps & { from: HeroFrom | null }) {
  const { from, ...rest } = props;
  const { t } = useI18n();
  useLayer(!!from, props.onClose);
  return (
    <AnimatePresence>
      {from && (
        <HeroMorphPage key="page" from={from} label={t("channels.info.title")}>
          <PageBody {...rest} />
        </HeroMorphPage>
      )}
    </AnimatePresence>
  );
}

type PageProps = {
  channel: Channel;
  similar?: ChannelInfo[];
  posts?: ChannelPost[] | null;
  onClose: () => void;
  onSearch: () => void;
  onShare: () => void;
  onMute: () => void;
  onFollow: () => void;
  onAsk: (what: Ask) => void;
  onInsights: () => void;
  onPatch: (patch: Partial<Channel>) => void;
  onDay: (post: ChannelPost) => void;
};

function PageBody({ channel, similar = [], posts = null, onClose, onSearch, onShare, onMute, onFollow, onAsk, onInsights, onPatch, onDay }: PageProps) {
  const { toast } = useApp();
  const { t, errorText, locale, dir, format } = useI18n();
  const router = useAppRouter();
  const owner = channel.role === "owner";
  const runs = owner || channel.role === "admin";
  const staff = canPost(channel.role);
  const [sheet, setSheet] = useState<null | "qr" | "edit" | "type" | "followers" | "admins" | "calendar" | "keep">(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [pick, setPick] = useState<{ what: "slow" | "keep"; x: number; y: number } | null>(null);
  const [staffCount, setStaffCount] = useState<number | null>(null);
  const shut = () => setSheet(null);
  useEffect(() => {
    if (!runs) return;
    let live = true;
    void answered(() => channelAdmins(channel.id)).then((res) => live && res.ok && setStaffCount(res.admins.length + 1));
    return () => {
      live = false;
    };
  }, [channel.id, runs, sheet]);

  // A setting moves at once, and goes back if the server refuses.
  const set = <K extends "comments" | "slow" | "keep">(key: K, value: Channel[K], save: () => Promise<{ ok: true } | Failure>) => {
    const was = channel[key];
    onPatch({ [key]: value } as Partial<Channel>);
    void answered(save).then((res) => {
      if (res.ok) return;
      onPatch({ [key]: was } as Partial<Channel>);
      toast(errorText(res));
    });
  };
  const at = (e: MouseEvent<HTMLElement>, what: "slow" | "keep") => {
    const r = e.currentTarget.getBoundingClientRect();
    setPick({ what, x: dir === "rtl" ? r.left + 12 : r.right - 276, y: r.bottom - 8 });
  };
  const story = () => {
    shareNextWith({ circle: "channel", scope: channel.id, label: channel.name });
    router.push("/updates?compose=camera");
  };

  const actions: { key: string; label: string; icon: LucideIcon; run: () => void }[] = !channel.following
    ? [
        { key: "follow", label: t("channels.follow"), icon: Plus, run: onFollow },
        { key: "share", label: t("common.share"), icon: Share, run: onShare },
      ]
    : staff
      ? [
          { key: "story", label: t("channels.info.story"), icon: CirclePlus, run: story },
          { key: "stats", label: t("channels.insights.title"), icon: BarChart3, run: onInsights },
          { key: "search", label: t("common.search"), icon: Search, run: onSearch },
          { key: "share", label: t("common.share"), icon: Share, run: onShare },
        ]
      : [
          { key: "mute", label: channel.muted ? t("chats.swipe.unmute") : t("chats.swipe.mute"), icon: channel.muted ? Bell : BellOff, run: onMute },
          { key: "search", label: t("common.search"), icon: Search, run: onSearch },
          { key: "share", label: t("common.share"), icon: Share, run: onShare },
          { key: "leave", label: t("groups.community.leave"), icon: LogOut, run: () => onAsk("unfollow") },
        ];
  const items: MenuItem[] = owner
    ? [
        { key: "edit", label: t("channels.info.edit"), icon: Pencil, onSelect: () => setSheet("edit") },
        { key: "clear", label: t("settings.chats.channelClear"), icon: Eraser, divider: true, onSelect: () => onAsk("clear") },
        { key: "delete", label: t("settings.chats.channelDelete"), icon: Trash2, danger: true, onSelect: () => onAsk("delete") },
      ]
    : [
        ...(staff ? [{ key: "mute", label: channel.muted ? t("chats.swipe.unmute") : t("chats.swipe.mute"), icon: channel.muted ? Bell : BellOff, onSelect: onMute }] : []),
        { key: "report", label: t("channels.feed.reportSend"), icon: Flag, onSelect: () => onAsk("report") },
        ...(channel.following ? [{ key: "leave", label: t("channels.leave"), icon: LogOut, danger: true, onSelect: () => onAsk("unfollow") }] : []),
      ];

  // What may be said under its posts and how long they stay: on its page, and where it is edited.
  const rules = (
    <>
      {owner && <Row icon={MessageCircle} title={t("channels.info.comments")} trailing={<Switch checked={channel.comments} onChange={(on) => set("comments", on, () => setChannelComments(channel.id, on))} label={t("channels.info.allowComments")} />} />}
      {channel.comments && (
        <div onClick={(e) => at(e, "slow")} data-channel-slow>
          <Row icon={Timer} title={t("groups.slowMode.label")} value={channel.slow ? spanText(channel.slow, locale, "short") : t("channels.info.slowOff")} onClick={() => {}} />
        </div>
      )}
      <div onClick={(e) => at(e, "keep")} data-channel-keep>
        <Row icon={TimerReset} title={t("channels.info.autoDelete")} value={channel.keep ? spanText(channel.keep, locale) : t("channels.info.slowOff")} onClick={() => {}} />
      </div>
    </>
  );

  return (
    <>
      <div data-scroll-page className="no-scrollbar relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain" data-channel-page>
        <ProfileHero
          name={channel.name}
          line={
            <>
              {t("channels.followers", { count: channel.followers })}
              {channel.official && <AssistantBadge />}
            </>
          }
          cover={channel.photo}
          avatar={(size) => <ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={size} official={channel.official} />}
          start={
            <button type="button" aria-label={t("common.back")} onClick={onClose} className={HERO_KEY}>
              <BackChevron size={22} className="rtl:-scale-x-100" />
            </button>
          }
          end={
            <button
              type="button"
              aria-label={t("common.more")}
              aria-haspopup="menu"
              data-morph-key
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
              }}
              className={HERO_KEY}
            >
              <Ellipsis size={23} strokeWidth={2} />
            </button>
          }
        />
        <div data-hero-rest className="mx-auto flex min-h-[calc(100%-64px)] w-full max-w-[640px] flex-col gap-5 px-4 pb-[calc(env(safe-area-inset-bottom)+28px)] md:px-5">
          <div className={cn("grid gap-2.5", actions.length === 4 ? "grid-cols-4" : "grid-cols-2")}>
            {actions.map((b) => (
              <button key={b.key} type="button" onClick={b.run} data-channel-act={b.key} className="glass flex min-w-0 flex-col items-center gap-1.5 rounded-[20px] px-1 py-3 text-[13px] font-medium active:bg-foreground/[0.08]">
                <b.icon size={20} strokeWidth={1.8} aria-hidden />
                <FitText className="text-center">{b.label}</FitText>
              </button>
            ))}
          </div>

          {channel.description && (
            <Group className="mb-0">
              <p dir="auto" className="px-4 py-3.5 text-[15.5px] leading-relaxed break-words whitespace-pre-wrap">
                <LinkedText text={channel.description} />
              </p>
            </Group>
          )}
          <Group className="mb-0">
            <Row icon={Link2} title={<span dir="ltr" className="block truncate">{channelUrl(channel).replace(/^https?:\/\//, "")}</span>} chevron={false} onClick={() => void copyToClipboard(channelUrl(channel)).then((ok) => toast(ok ? t("channels.feed.linkCopied") : t("channels.feed.linkFailed")))} />
            <Row icon={QrCode} title={t("channels.info.qr")} onClick={() => setSheet("qr")} />
          </Group>

          {runs && (
            <Group className="mb-0">
              <Row icon={Users} title={t("channels.insights.followers")} value={format.number(channel.followers)} onClick={() => setSheet("followers")} />
              <Row icon={ShieldCheck} title={t("channels.info.admins")} value={staffCount === null ? undefined : format.number(staffCount)} onClick={() => setSheet("admins")} />
              {owner && <Row icon={channel.visibility === "link" ? Lock : Globe2} title={t("channels.create.type")} value={channel.visibility === "link" ? t("channels.create.private") : t("channels.create.public")} onClick={() => setSheet("type")} />}
            </Group>
          )}
          {runs && <Group className="mb-0">{rules}</Group>}
          {(!!posts?.length || staff) && (
            <Group className="mb-0">
              {!!posts?.length && <Row icon={CalendarDays} title={t("channels.info.calendar")} onClick={() => setSheet("calendar")} />}
              {staff && <Row icon={Archive} title={t("status.archive.title")} href="/updates/archive" />}
            </Group>
          )}
          <SimilarChannels channels={similar} onOpen={onClose} />
          <p className="px-4 text-center text-[12.5px] text-muted-foreground">{t("channels.info.plain")}</p>
        </div>
      </div>

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
      <ActionMenu
        open={!!pick}
        onClose={() => setPick(null)}
        anchor={pick}
        items={
          pick?.what === "slow"
            ? CHANNEL_SLOW.map((s) => ({ key: String(s), label: s === 0 ? t("channels.info.slowOff") : spanText(s, locale), icon: channel.slow === s ? Check : undefined, onSelect: () => set("slow", s, () => setChannelSlow(channel.id, s)) }))
            : [
                ...CHANNEL_KEEP.map((s) => ({ key: String(s), label: s === 0 ? t("channels.info.slowOff") : spanText(s, locale), icon: channel.keep === s ? Check : undefined, onSelect: () => set("keep", s, () => setChannelKeep(channel.id, s)) })),
                { key: "custom", label: t("channels.info.custom"), icon: (CHANNEL_KEEP as readonly number[]).includes(channel.keep) ? undefined : Check, divider: true, onSelect: () => setSheet("keep") },
              ]
        }
      />
      <ChannelQr open={sheet === "qr"} onClose={shut} channel={channel} />
      <EditChannelSheet
        open={sheet === "edit"}
        channel={channel}
        onClose={shut}
        onPatch={onPatch}
        more={
          <Group className="mb-0">
            {rules}
            <Row icon={ShieldCheck} title={t("channels.info.admins")} onClick={() => setSheet("admins")} />
          </Group>
        }
      />
      <TypeSheet open={sheet === "type"} channel={channel} onClose={shut} onPatch={onPatch} />
      <KeepSheet open={sheet === "keep"} days={Math.max(1, Math.round(channel.keep / 86_400)) || 3} onClose={shut} onSave={(days) => set("keep", days * 86_400, () => setChannelKeep(channel.id, days * 86_400))} />
      <FollowersSheet open={sheet === "followers"} channel={channel} onClose={shut} onPatch={onPatch} />
      <AdminsSheet open={sheet === "admins"} channel={channel} onClose={shut} />
      <CalendarSheet
        open={sheet === "calendar"}
        onClose={shut}
        posts={posts ?? []}
        onPick={(p) => {
          shut();
          onClose();
          onDay(p);
        }}
      />
    </>
  );
}

// All there is to change about a channel, in one place: its picture, name and description, who can find it, and its rules (`more`).
function EditChannelSheet({ open, channel, onClose, onPatch, more }: { open: boolean; channel: Channel; onClose: () => void; onPatch: (patch: Partial<Channel>) => void; more: ReactNode }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [name, setName] = useState(channel.name);
  const [description, setDescription] = useState(channel.description);
  const [visibility, setVisibility] = useState(channel.visibility);
  const [link, setLink] = useState(channel.link ?? "");
  const [ok, setOk] = useState(true);
  const [busy, setBusy] = useState(false);
  const [was, setWas] = useState(open);
  if (open !== was) {
    setWas(open);
    if (open) {
      setName(channel.name);
      setDescription(channel.description);
      setVisibility(channel.visibility);
      setLink(channel.link ?? "");
      setOk(true);
    }
  }
  const said = name.trim() !== channel.name || description.trim() !== channel.description;
  const moved = visibility !== channel.visibility || (visibility === "discoverable" && link !== (channel.link ?? ""));
  const save = async () => {
    setBusy(true);
    const res = await answered(async () => {
      if (said) {
        const done = await editChannelAction(channel.id, { name, description });
        if (!done.ok) return done;
        onPatch({ name: name.trim(), description: description.trim() });
      }
      if (visibility !== channel.visibility) {
        const done = await setChannelVisibility(channel.id, visibility);
        if (!done.ok) return done;
        onPatch({ visibility, ...(visibility === "link" ? { link: undefined } : {}) });
      }
      if (visibility === "discoverable" && link !== (channel.link ?? "")) {
        const done = await editChannelAction(channel.id, { link });
        if (!done.ok) return done;
        onPatch({ link: link || undefined });
      }
      return { ok: true as const };
    });
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.info.edit")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6 md:px-6">
        <div className="flex justify-center pb-1">
          <EditablePhoto
            still
            over
            name={channel.name}
            hue={channel.hue}
            photo={channel.photo ?? ""}
            size={104}
            canEdit
            subject="channel"
            onSave={(src) => {
              const old = channel.photo;
              onPatch({ photo: src || undefined });
              void answered(() => editChannelAction(channel.id, { photo: src.replace(/^\/media\//, "") })).then((res) => {
                if (res.ok) return;
                onPatch({ photo: old });
                toast(errorText(res));
              });
            }}
          />
        </div>
        <FloatField id="channel-edit-name" value={name} onChange={setName} maxLength={CHANNEL_NAME_MAX} label={t("channels.create.name")} dir="auto" />
        <FloatField id="channel-edit-description" multiline rows={3} value={description} onChange={setDescription} maxLength={CHANNEL_DESCRIPTION_MAX} label={t("channels.create.description")} dir="auto" />
        <ChannelTypeEditor visibility={visibility} onVisibility={setVisibility} link={link} onLink={setLink} onOk={setOk} channelId={channel.id} />
        {more}
        <Button className="w-full" disabled={busy || !name.trim() || !(said || moved) || (visibility === "discoverable" && !!link && !ok)} onClick={() => void save()}>
          {t("common.save")}
        </Button>
      </div>
    </Sheet>
  );
}

function TypeSheet({ open, channel, onClose, onPatch }: { open: boolean; channel: Channel; onClose: () => void; onPatch: (patch: Partial<Channel>) => void }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [visibility, setVisibility] = useState(channel.visibility);
  const [link, setLink] = useState(channel.link ?? "");
  const [ok, setOk] = useState(true);
  const [busy, setBusy] = useState(false);
  const [was, setWas] = useState(open);
  if (open !== was) {
    setWas(open);
    if (open) {
      setVisibility(channel.visibility);
      setLink(channel.link ?? "");
      setOk(true);
    }
  }
  const save = async () => {
    setBusy(true);
    const res = await answered(async () => {
      if (visibility === "link") return setChannelVisibility(channel.id, "link");
      const shown = channel.visibility === "discoverable" ? { ok: true as const } : await setChannelVisibility(channel.id, "discoverable");
      return shown.ok ? editChannelAction(channel.id, { link }) : shown;
    });
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    onPatch({ visibility, link: visibility === "discoverable" && link ? link : undefined });
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.create.type")}>
      <div className="px-5 pt-1 pb-6 md:px-6">
        <ChannelTypeEditor visibility={visibility} onVisibility={setVisibility} link={link} onLink={setLink} onOk={setOk} channelId={channel.id} />
        <Button className="mt-6 w-full" disabled={busy || (visibility === "discoverable" && !!link && !ok)} onClick={() => void save()}>
          {t("common.save")}
        </Button>
      </div>
    </Sheet>
  );
}

// Any whole number of days, on a slider with the number large over it.
function KeepSheet({ open, days, onClose, onSave }: { open: boolean; days: number; onClose: () => void; onSave: (days: number) => void }) {
  const { t, locale } = useI18n();
  const [n, setN] = useState(days);
  const [was, setWas] = useState(open);
  if (open !== was) {
    setWas(open);
    if (open) setN(days);
  }
  const step = "glass grid size-12 place-items-center rounded-full active:scale-[0.92] disabled:opacity-40";
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.info.autoDelete")}>
      <div className="flex flex-col items-center gap-5 px-5 pt-2 pb-6 md:px-6">
        <div className="flex w-full items-center justify-between">
          <button type="button" aria-label="-1" disabled={n <= 1} onClick={() => setN((v) => Math.max(1, v - 1))} className={step}>
            <Minus size={20} aria-hidden />
          </button>
          <span className="text-[34px] font-bold tracking-[-0.02em] tabular-nums">{new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" }).format(n)}</span>
          <button type="button" aria-label="+1" disabled={n >= CHANNEL_KEEP_MAX_DAYS} onClick={() => setN((v) => Math.min(CHANNEL_KEEP_MAX_DAYS, v + 1))} className={step}>
            <Plus size={20} aria-hidden />
          </button>
        </div>
        <GlassRange wrap="w-full" min={1} max={CHANNEL_KEEP_MAX_DAYS} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label={t("channels.info.days")} className="h-8 w-full accent-(--foreground)" />
        <Button
          className="w-full"
          onClick={() => {
            onSave(n);
            onClose();
          }}
        >
          {t("common.save")}
        </Button>
      </div>
    </Sheet>
  );
}

// Everyone who follows it, newest first, with a search; one tapped can be made an admin (by the owner) or taken off.
function FollowersSheet({ open, channel, onClose, onPatch }: { open: boolean; channel: Channel; onClose: () => void; onPatch: (patch: Partial<Channel>) => void }) {
  const { toast } = useApp();
  const { t, errorText, dir } = useI18n();
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<ChannelPerson[] | null>(null);
  const [menu, setMenu] = useState<{ person: ChannelPerson; x: number; y: number } | null>(null);
  // Whose channel it is follows it too and is counted, so they are in the list, first; nobody can take them off.
  const [boss, setBoss] = useState<ChannelPerson | null>(null);
  useEffect(() => {
    if (!open) return;
    let live = true;
    void answered(() => channelAdmins(channel.id)).then((res) => live && res.ok && setBoss(res.owner));
    return () => {
      live = false;
    };
  }, [open, channel.id]);
  const needle = query.trim();
  useEffect(() => {
    if (!open) return;
    let live = true;
    const id = window.setTimeout(() => void answered(() => channelSubscribers(channel.id, needle)).then((res) => live && setPeople(res.ok ? res.people : [])), needle ? 220 : 0);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [open, channel.id, needle]);
  const run = async (person: ChannelPerson, what: "admin" | "remove") => {
    if (what === "remove") {
      setPeople((l) => l?.filter((p) => p.id !== person.id) ?? null);
      onPatch({ followers: Math.max(1, channel.followers - 1) });
    }
    const res = await answered(() => (what === "admin" ? setChannelAdmin(channel.id, person.id, true) : removeChannelSubscriber(channel.id, person.id)));
    if (!res.ok) toast(errorText(res));
    else if (what === "admin") toast(t("channels.info.adminAdded", { name: person.name }));
  };
  return (
    <PickerSheet open={open} onClose={onClose} title={t("channels.insights.followers")} tall>
      <SearchField value={query} onChange={setQuery} placeholder={t("channels.info.searchFollowers")} />
      {people !== null && !needle && boss && (
        <div className="flex items-center gap-3.5 px-0 pt-4 pb-2">
          <Avatar name={boss.name} hue={boss.hue} photo={boss.photo || undefined} size={44} />
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate text-[16px] font-medium">{boss.name}</span>
            <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{boss.handle}</bdi></span>
          </span>
          <span className="text-[13px] text-muted-foreground">{t("channels.comments.ownerTag")}</span>
        </div>
      )}
      {people === null ? (
        <Skeleton kind="rows" count={4} className="pt-3" />
      ) : people.length === 0 ? (
        <p className="px-1 pt-8 text-center text-[14.5px] text-muted-foreground">{needle ? t("channels.info.noFollowerMatch") : t("channels.info.noFollowers")}</p>
      ) : (
        <ul role="list" className="-mx-2 flex flex-col pt-2">
          {people.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-haspopup="menu"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setMenu({ person: p, x: dir === "rtl" ? r.left + 12 : r.right - 276, y: r.bottom - 8 });
                }}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-start active:bg-foreground/[0.08]"
              >
                <Avatar name={p.name} hue={p.hue} photo={p.photo || undefined} size={44} />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block truncate text-[16px] font-medium">{p.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{p.handle}</bdi></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        anchor={menu}
        layer="z-[70]"
        items={[
          ...(channel.role === "owner" ? [{ key: "admin", label: t("channels.info.addAdmin"), icon: ShieldCheck, onSelect: () => menu && void run(menu.person, "admin") }] : []),
          { key: "remove", label: t("channels.info.removeFollower"), icon: UserMinus, danger: true, onSelect: () => menu && void run(menu.person, "remove") },
        ]}
      />
    </PickerSheet>
  );
}

// Telegram's calendar of a channel: each month a grid of days, a day that had posts showing the first post's picture (or a
// dot for words alone), newest month first. A day picked closes the page and brings that day's first post into view.
export function CalendarSheet({ open, onClose, posts, onPick }: { open: boolean; onClose: () => void; posts: ChannelPost[]; onPick: (post: ChannelPost) => void }) {
  const { t, locale, format } = useI18n();
  // A day picked: its posts listed under its month, each with the start of its words (a channel that posts mostly text
  // reads by its words, not its pictures), and tapping one goes to it.
  const [day, setDay] = useState<string | null>(null);
  const byDay = new Map<string, ChannelPost[]>();
  for (const p of [...posts].sort((a, b) => a.at - b.at)) {
    const d = new Date(p.at);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    byDay.set(key, [...(byDay.get(key) ?? []), p]);
  }
  const months: { y: number; m: number }[] = [];
  for (const p of posts) {
    const d = new Date(p.at);
    if (!months.some((x) => x.y === d.getFullYear() && x.m === d.getMonth())) months.push({ y: d.getFullYear(), m: d.getMonth() });
  }
  months.sort((a, b) => b.y - a.y || b.m - a.m);
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  // Monday first, as most of the world's calendars start.
  const heads = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(2024, 0, 1 + i)));
  return (
      <Sheet open={open} onClose={onClose} title={t("channels.info.calendar")}>
        <div className="flex flex-col gap-6 px-4 pb-6" data-channel-calendar>
          {months.map(({ y, m }) => {
            const first = new Date(y, m, 1);
            const lead = (first.getDay() + 6) % 7;
            const count = new Date(y, m + 1, 0).getDate();
            const pickedHere = day?.startsWith(`${y}-${m}-`) ? (byDay.get(day) ?? []) : [];
            return (
              <section key={`${y}-${m}`}>
                <h3 suppressHydrationWarning className="px-1 pb-2 text-[15px] font-semibold capitalize">{monthName.format(first)}</h3>
                <div className="grid grid-cols-7 gap-1 text-center">
                  {heads.map((h, i) => (
                    <span key={i} className="pb-1 text-[11px] font-medium text-muted-foreground">{h}</span>
                  ))}
                  {Array.from({ length: lead }, (_, i) => (
                    <span key={`l${i}`} />
                  ))}
                  {Array.from({ length: count }, (_, i) => {
                    const key = `${y}-${m}-${i + 1}`;
                    const list = byDay.get(key);
                    if (!list) return <span key={i} className="grid aspect-square place-items-center text-[13px] text-muted-foreground/70 tabular-nums">{i + 1}</span>;
                    const pic = list.find((p) => p.media);
                    const on = day === key;
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={on}
                        data-calendar-day={i + 1}
                        onClick={() => setDay(on ? null : key)}
                        className={cn("relative grid aspect-square place-items-center overflow-hidden rounded-full text-[13px] font-semibold tabular-nums transition-[scale,box-shadow] active:scale-90", on && "shadow-[0_0_0_2.5px_var(--foreground)]")}
                        style={pic ? { background: `url("/media/${encodeURIComponent(pic.media!)}") center / cover` } : undefined}
                      >
                        {pic ? <span className="absolute inset-0 grid place-items-center bg-black/30 text-white">{i + 1}</span> : <span className="grid size-full place-items-center rounded-full bg-foreground/[0.1]">{i + 1}</span>}
                        {list.length > 1 && <span className="absolute end-0.5 top-0.5 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-foreground px-1 text-[9.5px] leading-none font-bold text-background">{list.length}</span>}
                      </button>
                    );
                  })}
                </div>
                {pickedHere.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-1.5" data-calendar-posts>
                    {pickedHere.map((p) => (
                      <li key={p.id}>
                        <button type="button" onClick={() => onPick(p)} className="flex w-full items-center gap-3 rounded-[18px] glass-tile p-2.5 text-start transition-colors hover:bg-foreground/[0.07]">
                          {p.media ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={`/media/${encodeURIComponent(p.media)}`} alt="" className="size-12 shrink-0 rounded-[12px] object-cover" />
                          ) : null}
                          <span className="min-w-0 flex-1">
                            <span dir="auto" className="line-clamp-2 text-[14.5px] leading-snug">{p.body || p.poll?.question || "\u00a0"}</span>
                            <span suppressHydrationWarning className="block text-[12px] text-muted-foreground">{format.clock(p.at)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </Sheet>
  );
}

// Telegram's "similar channels" under a channel: the ones its followers also follow, in a row to swipe, each opening its page.
function SimilarChannels({ channels, onOpen }: { channels: ChannelInfo[]; onOpen: () => void }) {
  const { t } = useI18n();
  if (!channels.length) return null;
  return (
    <section aria-label={t("channels.info.similar")} className="-mx-4 md:-mx-5">
      <h3 className="px-6 pb-2 text-[13px] font-medium text-muted-foreground">{t("channels.info.similar")}</h3>
      <div className="no-scrollbar edge-fade flex gap-3 overflow-x-auto px-4 pb-2">
        {channels.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2, delay: 0.04 * i }}>
            <Link
              href={`/channels/${c.id}`}
              scroll={false}
              onClick={onOpen}
              data-similar-channel={c.id}
              className="group flex w-[84px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 text-center transition-colors hover:bg-foreground/[0.05]"
            >
              <span className="transition-transform duration-200 group-active:scale-95">
                <ChannelAvatar name={c.name} hue={c.hue} photo={c.photo} size={60} official={c.official} />
              </span>
              <span dir="auto" className="w-full truncate px-1 text-[12.5px] leading-tight font-medium">{c.name}</span>
              <span className="w-full truncate px-1 text-[11px] leading-tight text-muted-foreground">{t("channels.followers", { count: c.followers })}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// Who runs the channel. Its owner changes what each may do, takes one off, or picks another from the people who follow it.
function AdminsSheet({ open, channel, onClose }: { open: boolean; channel: Channel; onClose: () => void }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [team, setTeam] = useState<{ owner: ChannelPerson | null; admins: (ChannelPerson & { role: ChannelStaff })[] } | null>(null);
  const [roleOf, setRoleOf] = useState<{ person: ChannelPerson; x: number; y: number } | null>(null);
  const [picking, setPicking] = useState(false);
  const [removing, setRemoving] = useState<ChannelPerson | null>(null);
  const owner = channel.role === "owner";

  const load = useCallback(async () => {
    if (!open) return;
    const res = await answered(() => channelAdmins(channel.id));
    if (res.ok) setTeam({ owner: res.owner, admins: res.admins });
  }, [channel.id, open]);
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  const remove = async (person: ChannelPerson) => {
    setTeam((tm) => (tm ? { ...tm, admins: tm.admins.filter((a) => a.id !== person.id) } : tm));
    const res = await answered(() => setChannelAdmin(channel.id, person.id, false));
    if (!res.ok) toast(errorText(res));
    else toast(t("channels.info.adminRemoved", { name: person.name }));
    void load();
  };

  const full = (team?.admins.length ?? 0) >= CHANNEL_ADMINS_MAX;

  return (
    <Sheet open={open} onClose={onClose} title={t("channels.info.admins")}>
      <div className="px-4 pb-6 md:px-5">
        <Group className="mb-0">
          {team === null ? (
            <Skeleton kind="rows" count={2} />
          ) : (
            <>
              {team.owner && <PersonRow person={team.owner} tag={t("channels.comments.ownerTag")} />}
              {team.admins.map((a) => (
                <PersonRow
                  key={a.id}
                  person={a}
                  tag={t(`channels.info.role.${a.role}`)}
                  onTag={owner ? (e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    setRoleOf({ person: a, x: r.right - 264, y: r.bottom + 6 });
                  } : undefined}
                  action={owner ? <IconButton label={t("channels.info.removeAdmin", { name: a.name })} icon={X} tone="ghost" size="sm" onClick={() => setRemoving(a)} /> : undefined}
                />
              ))}
              {owner && !full && <Row icon={UserPlus} title={t("channels.info.addAdmin")} onClick={() => setPicking(true)} />}
            </>
          )}
        </Group>
      </div>
      {owner && (
        <AddAdminSheet
          open={picking}
          channelId={channel.id}
          onClose={() => setPicking(false)}
          onAdded={(person) => {
            setPicking(false);
            toast(t("channels.info.adminAdded", { name: person.name }));
            void load();
          }}
        />
      )}
      {/* What someone helping run it may do: everything, posting alone, or looking after comments alone. */}
      <ActionMenu
        open={!!roleOf}
        onClose={() => setRoleOf(null)}
        anchor={roleOf}
        items={CHANNEL_STAFF.map((r) => ({
          key: r,
          label: t(`channels.info.role.${r}`),
          detail: t(`channels.info.roleSub.${r}`),
          icon: r === "admin" ? ShieldCheck : r === "editor" ? PenLine : MessageSquareWarning,
          onSelect: () => {
            const p = roleOf?.person;
            if (p) void answered(() => setChannelAdmin(channel.id, p.id, true, r)).then((res) => (res.ok ? void load() : toast(errorText(res))));
          },
        }))}
      />
      <ConfirmSheet
        state={
          removing
            ? { title: t("channels.info.removeTitle", { name: removing.name }), body: t("channels.info.removeText"), label: t("channels.info.remove"), danger: true, run: () => void remove(removing) }
            : null
        }
        onClose={() => setRemoving(null)}
      />
    </Sheet>
  );
}

// One person in the admins card: their photo, name and username, their place, and the owner's way to remove an admin.
function PersonRow({ person, tag, action, onTag }: { person: ChannelPerson; tag: string; action?: ReactNode; onTag?: (e: MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <div className="flex min-h-[60px] items-center gap-3.5 px-4 py-2.5 md:min-h-[56px]" data-channel-admin={person.id}>
      <Avatar name={person.name} hue={person.hue} photo={person.photo || undefined} size={40} />
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate text-[15.5px] font-medium">
          {person.name}
        </span>
        <span className="block truncate text-[13px] text-muted-foreground">
          <bdi dir="ltr">@{person.handle}</bdi>
        </span>
      </span>
      {onTag ? (
        <button type="button" onClick={onTag} aria-haspopup="menu" className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full glass-tile ps-3 pe-2 text-[13px] font-medium active:scale-95" data-channel-role>
          {tag} <ChevronDown size={14} strokeWidth={2.2} aria-hidden />
        </button>
      ) : (
        <span className="shrink-0 text-[13px] text-muted-foreground">{tag}</span>
      )}
      {action}
    </div>
  );
}

// Picks a follower to make an admin: the newest followers first, or those whose name or username matches what is typed.
function AddAdminSheet({ open, channelId, onClose, onAdded }: { open: boolean; channelId: string; onClose: () => void; onAdded: (person: ChannelPerson) => void }) {
  const { t } = useI18n();
  return (
    <PickerSheet open={open} onClose={onClose} title={t("channels.info.addAdmin")}>
      <FollowerPicker channelId={channelId} onAdded={onAdded} />
    </PickerSheet>
  );
}

function FollowerPicker({ channelId, onAdded }: { channelId: string; onAdded: (person: ChannelPerson) => void }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; people: ChannelPerson[] } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const needle = query.trim();

  // Asked a moment after typing stops, so each letter isn't a request.
  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(() => {
      void answered(() => findChannelFollowers(channelId, needle)).then((res) => {
        if (live) setFound({ query: needle, people: res.ok ? res.people : [] });
      });
    }, needle ? 220 : 0);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [channelId, needle]);

  const pick = async (person: ChannelPerson) => {
    if (busy) return;
    setBusy(person.id);
    const res = await answered(() => setChannelAdmin(channelId, person.id, true));
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    onAdded(person);
  };

  const people = found?.people ?? [];
  const waiting = found === null || found.query !== needle;
  return (
    <div className="flex flex-col gap-3">
      <SearchField value={query} onChange={setQuery} placeholder={t("channels.info.searchFollowers")} />
      <ul role="list" className="flex flex-col">
        {people.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void pick(p)}
              className="flex min-h-[56px] w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1] disabled:opacity-60"
            >
              <Avatar name={p.name} hue={p.hue} photo={p.photo || undefined} size={42} />
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block truncate text-[15.5px] font-medium">
                  {p.name}
                </span>
                <span className="block truncate text-[13px] text-muted-foreground">
                  <bdi dir="ltr">@{p.handle}</bdi>
                </span>
              </span>
              {busy === p.id && <Spinner />}
            </button>
          </li>
        ))}
      </ul>
      {waiting && people.length === 0 && <p className="px-1 pt-2 text-[13px] text-muted-foreground">{t("common.searching")}</p>}
      {!waiting && people.length === 0 && (
        <p className="px-1 pt-6 text-center text-[14px] text-muted-foreground">{needle ? t("channels.info.noFollowerMatch") : t("channels.info.noFollowers")}</p>
      )}
    </div>
  );
}

// A channel's own QR code: its link drawn in round dots on a card of its colour, with its mark in the middle, to show to
// someone or save. Scanned, it opens the channel (anyone can follow it from there, a link-only one included).
function ChannelQr({ open, onClose, channel }: { open: boolean; onClose: () => void; channel: Channel }) {
  const { t } = useI18n();
  const { toast } = useApp();
  const url = channelUrl(channel);
  const shape = open && url ? qrShape(url, { hole: true, disc: true }) : null;
  const h = channel.hue;
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: channel.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast(t("channels.feed.linkCopied"));
      }
    } catch {
      // Closed without sharing.
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.info.qr")} layer="z-[60]">
      <div className="flex flex-col items-center gap-4 px-5 pb-6" data-channel-qr>
        <div className="relative w-full max-w-[320px] overflow-hidden rounded-[32px] p-[22px] shadow-[0_24px_50px_-26px_rgb(0_0_0/0.55)]" style={{ background: `radial-gradient(120% 90% at 20% 10%, oklch(0.78 0.13 ${h}), oklch(0.52 0.16 ${(h + 40) % 360}))` }}>
          <div className="relative aspect-square w-full rounded-[22px] bg-white p-3">
            {shape && (
              <svg viewBox={`0 0 ${shape.size} ${shape.size}`} className="size-full" aria-label={url}>
                <defs>
                  <linearGradient id="cqr" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={`oklch(0.42 0.16 ${h})`} />
                    <stop offset="1" stopColor={`oklch(0.36 0.16 ${(h + 40) % 360})`} />
                  </linearGradient>
                </defs>
                <path d={shape.path} fill="url(#cqr)" />
              </svg>
            )}
            <span className="absolute inset-0 grid place-items-center">
              <span className="rounded-full bg-white p-1.5">
                <ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={52} official={channel.official} />
              </span>
            </span>
          </div>
          <p dir="auto" className="mt-4 truncate text-center text-[19px] font-bold text-white">
            {channel.name}
          </p>
        </div>
        <button type="button" onClick={() => void share()} className="metal h-12 w-full max-w-[320px] rounded-full text-[15.5px] font-semibold active:scale-[0.98]" data-channel-qr-share>
          {t("channels.info.qrShare")}
        </button>
      </div>
    </Sheet>
  );
}
