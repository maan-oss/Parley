"use client";

import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { BarChart3, CalendarDays, ChevronDown, ChevronLeft, MessageSquareWarning, PenLine, Link as LinkIcon, MessageCircle, QrCode, ShieldCheck, UserPlus, X } from "lucide-react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ProfileHero } from "./settings-hero";
import { qrShape } from "@/lib/qr-shape";
import { cn } from "@/lib/cn";
import { channelAdmins, findChannelFollowers, setChannelAdmin, setChannelComments, setChannelSlow } from "@/app/channel-actions";
import { answered } from "@/lib/i18n/errors";
import { CHANNEL_ADMINS_MAX, CHANNEL_SLOW, CHANNEL_STAFF, canPost, type ChannelStaff, type ChannelInfo, type ChannelPerson, type ChannelPost, type ChannelView } from "@/lib/channel";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, ConfirmSheet, Group, IconButton, Row, Sheet, Spinner, Switch, Skeleton, useLayer, useMounted, useReduceMotion } from "./ui";
import { PickerSheet, SearchField } from "./pickers";
import { AssistantBadge } from "./assistant-badge";
import { ChannelAvatar } from "./channel-parts";

type Channel = ChannelView["channel"];

// A channel's info: its mark, name, followers and description; a way to copy its link; for its owner and admins its
// insights; for its owner the switch for comments; and its admins, which the owner adds (from the people who follow it, up
// to 16) and removes. It also says plainly that a channel isn't end-to-end encrypted.
export function ChannelInfoSheet({
  open,
  channel,
  similar = [],
  posts = null,
  onClose,
  onCopyLink,
  onInsights,
  onCommentsChange,
}: {
  open: boolean;
  channel: Channel;
  similar?: ChannelInfo[];
  posts?: ChannelPost[] | null;
  onClose: () => void;
  onCopyLink: () => void;
  onInsights: () => void;
  onCommentsChange: (on: boolean) => void;
}) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  useLayer(open, onClose);
  const mounted = useMounted();
  const [qr, setQr] = useState(false);
  if (!mounted) return null;
  const glass = "glass pointer-events-auto grid size-11 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.92]";
  // Telegram's channel page: a page of its own sliding in, the channel large at its top under floating keys, drawn up into the
  // bar as it scrolls (settings-hero.tsx), then what you can do, what it is about, its admins and channels like it.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="channel-page"
          role="dialog"
          aria-label={t("channels.info.title")}
          className="fixed inset-0 z-[45] bg-background"
          initial={reduce ? { opacity: 0 } : { x: "100%" }}
          animate={reduce ? { opacity: 1 } : { x: 0 }}
          exit={reduce ? { opacity: 0 } : { x: "100%" }}
          transition={{ type: "spring", visualDuration: 0.42, bounce: 0.04 }}
          style={{ boxShadow: "-18px 0 40px -24px rgb(0 0 0 / 0.35)" }}
        >
          <div data-scroll-page className="relative h-full overflow-x-hidden overflow-y-auto overscroll-contain">
            <ProfileHero
              name={channel.name}
              line={t("channels.followers", { count: channel.followers })}
              avatar={(size) => <ChannelAvatar name={channel.name} hue={channel.hue} size={size} official={channel.official} />}
              start={
                <button type="button" aria-label={t("common.back")} onClick={onClose} className={glass}>
                  <ChevronLeft size={22} strokeWidth={2} className="rtl:-scale-x-100" />
                </button>
              }
              end={
                <span className="flex gap-2">
                  <button type="button" aria-label={t("channels.info.qr")} onClick={() => setQr(true)} className={glass} data-channel-qr-open>
                    <QrCode size={19} strokeWidth={1.9} />
                  </button>
                  <button type="button" aria-label={t("channels.feed.copyLink")} onClick={onCopyLink} className={glass}>
                    <LinkIcon size={19} strokeWidth={1.9} />
                  </button>
                </span>
              }
            />
            <ChannelQr open={qr} onClose={() => setQr(false)} channel={channel} />
            <div className="mx-auto w-full max-w-[640px] pb-[calc(env(safe-area-inset-bottom)+24px)]">
              <InfoBody channel={channel} bare onCopyLink={onCopyLink} onInsights={onInsights} onCommentsChange={onCommentsChange} />
              {posts && posts.length > 0 && <CalendarRow posts={posts} onPick={onClose} />}
              <SimilarChannels channels={similar} onOpen={onClose} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// Telegram's calendar of a channel: each month a grid of days, a day that had posts showing the first post's picture (or a
// dot for words alone), newest month first. A day picked closes the page and brings that day's first post into view.
function CalendarRow({ posts, onPick }: { posts: ChannelPost[]; onPick: () => void }) {
  const { t, locale, format } = useI18n();
  const [open, setOpen] = useState(false);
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
  const go = (post: ChannelPost) => {
    setOpen(false);
    onPick();
    window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-channel-post="${CSS.escape(post.id)}"]`);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      el?.animate([{ boxShadow: "0 0 0 0 transparent" }, { boxShadow: "0 0 0 3px var(--foreground)" }, { boxShadow: "0 0 0 0 transparent" }], { duration: 1400, easing: "ease-out" });
    }, 420);
  };
  return (
    <>
      <div className="px-4">
        <Group>
          <Row icon={CalendarDays} title={t("channels.info.calendar")} onClick={() => setOpen(true)} />
        </Group>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("channels.info.calendar")}>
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
                        <button type="button" onClick={() => go(p)} className="flex w-full items-center gap-3 rounded-[18px] bg-foreground/[0.045] p-2.5 text-start transition-colors hover:bg-foreground/[0.07]">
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
    </>
  );
}

// Telegram's "similar channels" under a channel: the ones its followers also follow, in a row to swipe, each opening its page.
function SimilarChannels({ channels, onOpen }: { channels: ChannelInfo[]; onOpen: () => void }) {
  const { t } = useI18n();
  if (!channels.length) return null;
  return (
    <section aria-label={t("channels.info.similar")} className="mt-2">
      <h3 className="px-8 pb-2 text-[13px] font-medium text-muted-foreground">{t("channels.info.similar")}</h3>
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
                <ChannelAvatar name={c.name} hue={c.hue} size={60} official={c.official} />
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

function InfoBody({ channel, onCopyLink, onInsights, onCommentsChange, bare = false }: { channel: Channel; onCopyLink: () => void; onInsights: () => void; onCommentsChange: (on: boolean) => void; bare?: boolean }) {
  const { toast } = useApp();
  const { t, errorText, locale } = useI18n();
  const [team, setTeam] = useState<{ owner: ChannelPerson | null; admins: (ChannelPerson & { role: ChannelStaff })[] } | null>(null);
  const [roleOf, setRoleOf] = useState<{ person: ChannelPerson; x: number; y: number } | null>(null);
  const [slow, setSlow] = useState(channel.slow);
  const [picking, setPicking] = useState(false);
  const [removing, setRemoving] = useState<ChannelPerson | null>(null);
  const owner = channel.role === "owner";

  const load = useCallback(async () => {
    if (!channel.following) return;
    const res = await answered(() => channelAdmins(channel.id));
    if (res.ok) setTeam({ owner: res.owner, admins: res.admins });
  }, [channel.id, channel.following]);
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  // The switch moves at once; the feed takes it back if the server refuses.
  const toggleComments = async (on: boolean) => {
    onCommentsChange(on);
    const res = await answered(() => setChannelComments(channel.id, on));
    if (!res.ok) {
      onCommentsChange(!on);
      toast(errorText(res));
      return;
    }
    toast(on ? t("channels.info.commentsOn") : t("channels.info.commentsOffDone"));
  };

  const remove = async (person: ChannelPerson) => {
    setTeam((tm) => (tm ? { ...tm, admins: tm.admins.filter((a) => a.id !== person.id) } : tm));
    const res = await answered(() => setChannelAdmin(channel.id, person.id, false));
    if (!res.ok) toast(errorText(res));
    else toast(t("channels.info.adminRemoved", { name: person.name }));
    void load();
  };

  const full = (team?.admins.length ?? 0) >= CHANNEL_ADMINS_MAX;

  return (
    <div className="px-4 pb-6 md:px-5">
      {bare ? (
        channel.description && (
          <div className="glass mb-6 rounded-[22px] px-4 py-3.5">
            <p dir="auto" className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
              {channel.description}
            </p>
          </div>
        )
      ) : (
      <div className="flex flex-col items-center gap-2 px-2 pt-1 pb-6 text-center">
        <ChannelAvatar name={channel.name} hue={channel.hue} size={76} official={channel.official} />
        <h3 dir="auto" className="mt-1 inline-flex items-center gap-1.5 text-[21px] leading-tight font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
          {channel.name}
          {channel.official && <AssistantBadge />}
        </h3>
        <p className="text-[14px] text-muted-foreground">{t("channels.info.summary", { followers: t("channels.followers", { count: channel.followers }) })}</p>
        {channel.description && (
          <p dir="auto" className="mt-1 max-w-[42ch] text-[14.5px] leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
            {channel.description}
          </p>
        )}
      </div>
      )}

      <Group>
        <Row icon={LinkIcon} title={t("channels.feed.copyLink")} onClick={onCopyLink} chevron={false} />
        {canPost(channel.role) && <Row icon={BarChart3} title={t("channels.insights.title")} onClick={onInsights} />}
      </Group>

      {owner && (
        <Group title={t("channels.info.comments")}>
          <Row icon={MessageCircle} title={t("channels.info.allowComments")} trailing={<Switch checked={channel.comments} onChange={(on) => void toggleComments(on)} label={t("channels.info.allowComments")} />} />
        </Group>
      )}
      {(owner || channel.role === "admin") && channel.comments && (
        <Group title={t("groups.slowMode.label")}>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 py-3" role="radiogroup" aria-label={t("groups.slowMode.label")} data-channel-slow>
            {CHANNEL_SLOW.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={slow === s}
                onClick={() => {
                  const was = slow;
                  setSlow(s);
                  void answered(() => setChannelSlow(channel.id, s)).then((res) => {
                    if (!res.ok) {
                      setSlow(was);
                      toast(errorText(res));
                    }
                  });
                }}
                className={cn("h-10 shrink-0 rounded-full px-4 text-[14px] font-medium tabular-nums transition-colors active:scale-95", slow === s ? "bg-foreground text-background" : "bg-foreground/[0.07]")}
              >
                {s === 0 ? t("channels.info.slowOff") : slowText(s, locale)}
              </button>
            ))}
          </div>
        </Group>
      )}

      {channel.following && (
        <Group title={t("channels.info.admins")}>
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
      )}

      <p className="flex items-start gap-2.5 px-4 text-[13px] leading-relaxed text-muted-foreground">
        <ShieldCheck size={16} strokeWidth={1.8} aria-hidden className="mt-0.5 shrink-0" />
        {t("channels.info.privacy")}
      </p>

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
    </div>
  );
}

// A wait in the reader's own short words: "30 sec", "5 min", "1 hr".
function slowText(seconds: number, locale: string): string {
  const [n, unit] = seconds >= 3600 ? [seconds / 3600, "hour"] : seconds >= 60 ? [seconds / 60, "minute"] : [seconds, "second"];
  return new Intl.NumberFormat(locale, { style: "unit", unit: String(unit), unitDisplay: "short" }).format(Number(n));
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
        <button type="button" onClick={onTag} aria-haspopup="menu" className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-foreground/[0.07] ps-3 pe-2 text-[13px] font-medium active:scale-95" data-channel-role>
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
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/channels/${channel.id}`;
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
        <div className="relative w-full max-w-[320px] overflow-hidden rounded-[32px] p-6 shadow-[0_24px_50px_-26px_rgb(0_0_0/0.55)]" style={{ background: `radial-gradient(120% 90% at 20% 10%, oklch(0.78 0.13 ${h}), oklch(0.52 0.16 ${(h + 40) % 360}))` }}>
          <div className="relative aspect-square w-full rounded-[22px] bg-white p-4">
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
                <ChannelAvatar name={channel.name} hue={channel.hue} size={52} official={channel.official} />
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
