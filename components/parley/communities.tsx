"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { ArrowLeft, Megaphone, Users, LogOut, Plus, Hash, Globe, Lock, UserPlus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { discoverCommunities, groupsInCommunity, joinCommunity, newCommunity } from "@/app/actions";
import { newAnnouncementId, rememberGroupKey, sealNewCommunity } from "@/lib/e2e/group";
import { hueFor, hueGradient } from "@/lib/hues";
import type { Community } from "@/lib/types";
import { useApp, useCalmMotion } from "./provider";
import { Button, Empty, IconButton, Row, Sheet, Switch, spring, Group as UiGroup, stagger, useFirstShow, Loading, ConfirmSheet, useIsSplit, usePrefersReducedMotion } from "./ui";
import { Column, ScrollPage } from "./shell";
import { PUSHED, PullEdge, usePush } from "./screen-push";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { answered, failure, type Failure } from "@/lib/i18n/errors";

type Discoverable = Community & { members: number };

function Cover({ hue, name, count }: { hue: number; name: string; count?: number }) {
  const { t } = useI18n();
  return (
    <div className="relative h-[108px] overflow-hidden rounded-[24px]" style={{ background: hueGradient(hue) }}>
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white">
        <p className="text-[19px] font-bold tracking-[-0.01em] drop-shadow-sm">{name}</p>
        {count !== undefined && <span className="glass rounded-full px-2.5 py-1 text-[12px] font-medium text-foreground">{t("groups.community.members", { count })}</span>}
      </div>
    </div>
  );
}

function CreateCommunity({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // Listed in Discover: anyone can find and join it, so its name stays plain. Off (the default): private, and sealed.
  const [listed, setListed] = useState(false);
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);

  // A private community's name and description are sealed under a key of its own, kept here under its announcement channel
  // before the server hears of it (lib/e2e/group.ts), so the community opens here at once.
  const make = async (): Promise<Awaited<ReturnType<typeof newCommunity>>> => {
    if (listed) return answered(() => newCommunity({ name, description, hue: hueFor(name) }));
    const sealed = await sealNewCommunity(name.trim(), description).catch(() => null);
    if (!sealed) return failure("e2e.badKeys");
    const announcementId = newAnnouncementId();
    await rememberGroupKey(announcementId, sealed.key);
    // The colour is not from the name, which the server doesn't know.
    return answered(() =>
      newCommunity({ name: "", description: "", hue: hueFor(crypto.randomUUID()), sealed: { nameCipher: sealed.nameCipher, descriptionCipher: sealed.descriptionCipher, keyEnvelope: sealed.keyEnvelope, announcementId } }),
    );
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await make();
    setBusy(false);
    if (!res.ok) return setError(res);
    await sync();
    toast(t("groups.community.ready", { name: name.trim() }));
    onClose();
    router.push(`/communities/${res.communityId}`);
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("groups.community.new")}>
      <form onSubmit={submit} className="flex flex-col gap-3 px-5 pt-1 pb-6">
        <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder={t("groups.community.name")} aria-label={t("groups.community.name")} dir="auto" className="field h-14 rounded-2xl px-4 text-[16px] outline-none placeholder:text-muted-foreground" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} rows={3} placeholder={t("groups.community.about")} aria-label={t("groups.community.description")} dir="auto" className="field resize-none rounded-2xl px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground" />
        {/* Private and sealed, or listed in Discover: one switch, with what each means said under it. */}
        <div className="glass flex min-h-[60px] items-center gap-3 rounded-2xl ps-4 pe-3.5 py-3">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-foreground/[0.06] text-foreground">
            {listed ? <Globe size={18} strokeWidth={1.9} /> : <Lock size={17} strokeWidth={2} />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-snug font-medium">{t("groups.community.listed")}</span>
            <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{listed ? t("groups.community.listedOn") : t("groups.community.listedOff")}</span>
          </span>
          <Switch checked={listed} onChange={setListed} label={t("groups.community.listed")} />
        </div>
        <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("groups.community.note")}</p>
        {error && <p role="alert" className="px-1 text-[13.5px] text-(--danger)">{errorText(error)}</p>}
        <Button type="submit" className="mt-1 w-full" disabled={!name.trim() || busy}>
          {busy ? t("chats.group.creating") : t("groups.community.create")}
        </Button>
      </form>
    </Sheet>
  );
}

// The Communities pages. The list, and a community pushed over it on a phone (screen-push.tsx), as a chat is over the chat
// list: the list stays on the page beneath, and a community just closed stays on top while it slides off. Both are drawn here
// from the address; their pages only give them one.
export function CommunitiesFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { dir } = useI18n();
  const id = /^\/communities\/([^/?#]+)/.exec(pathname)?.[1];
  const split = useIsSplit();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const listRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const push = usePush({ under: listRef, over: paneRef, shade: shadeRef }, { top: !!id, enabled: !split, rtl: dir === "rtl", still: reduce, onBack: () => router.push("/communities") });
  const [last, setLast] = useState(id);
  if (id && id !== last) setLast(id);
  const shown = id ?? (push.both ? last : undefined);
  return (
    <div className="relative flex min-h-0 min-w-0 flex-1">
      <div ref={listRef} className={cn("flex min-h-0 w-full flex-col", id && !push.both && "hidden")}>
        <Column>
          <CommunitiesScreen />
        </Column>
      </div>
      {push.both && <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black/[0.1] opacity-0" />}
      <div ref={paneRef} className={cn("relative min-h-0 min-w-0 flex-1 flex-col", shown ? "flex" : "hidden", push.both && PUSHED)}>
        {shown && (
          <Column>
            <CommunityDetail key={shown} id={decodeURIComponent(shown)} />
          </Column>
        )}
        <PullEdge push={push} />
      </div>
      {children}
    </div>
  );
}

export function CommunitiesScreen() {
  const router = useRouter();
  const firstShow = useFirstShow("communities");
  const { state, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const [discover, setDiscover] = useState<Discoverable[] | null>(null);
  const [creating, setCreating] = useState(false);
  const joined = state.communities.filter((c) => c.joined);
  const joinedIds = new Set(joined.map((c) => c.id));
  // The empty state carries its own "New community" button, so the header "+" would only repeat it.
  const empty = joined.length === 0 && discover !== null && discover.length === 0;

  // Re-read the directory whenever the set of communities I belong to changes, leaving out the ones I'm in as it arrives.
  const notJoined = useEffectEvent((list: Discoverable[]) => list.filter((c) => !joinedIds.has(c.id)));
  const joinedCount = joined.length;
  useEffect(() => {
    let alive = true;
    void discoverCommunities().then((list) => {
      if (alive) setDiscover(notJoined(list));
    });
    return () => {
      alive = false;
    };
  }, [joinedCount]);

  const join = async (c: Discoverable) => {
    const res = await joinCommunity(c.id, true);
    if (!res.ok) return toast(errorText(res));
    await sync();
    toast(t("groups.community.joined", { name: c.name }));
  };

  return (
    <>
      <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" onClick={() => (window.history.length > 1 ? router.back() : router.push("/chats"))} />
        <h1 className="min-w-0 flex-1 truncate text-[20px] leading-tight font-bold tracking-[-0.01em]">{t("groups.community.title")}</h1>
        {!empty && <IconButton label={t("groups.community.new")} icon={Plus} tone="glass" size="sm" onClick={() => setCreating(true)} />}
      </header>
      <ScrollPage>
        {joined.length > 0 && <h3 className="px-4 pt-4 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("groups.community.yours")}</h3>}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-4 md:grid-cols-2 md:gap-4 md:px-6">
          {joined.map((c, i) => {
            const announcement = state.chats.find((x) => x.id === c.announcementChatId);
            const groupCount = state.chats.filter((x) => x.communityId === c.id && x.kind === "group" && !x.exited).length + (announcement ? 1 : 0);
            return (
              <motion.div key={c.id} initial={firstShow ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: stagger(i, 0.05) }}>
                <Link href={`/communities/${c.id}`} className="group block rounded-[26px] p-1.5 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.05]">
                  <Cover hue={c.hue} name={c.name} count={announcement?.memberIds.length ?? 0} />
                  <p className="line-clamp-2 px-3 pt-2.5 pb-1 text-[14px] leading-snug text-muted-foreground">{c.description || t("groups.community.groups", { count: groupCount })}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* The directory as one grouped list, as Settings is: a row each, the lines between them starting at the words, and
            its label in from the card's edge as every label over a card is. */}
        {discover && discover.length > 0 && (
          <div className="px-4 pt-7 md:px-6">
            <h3 className="px-4 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("groups.community.discover")}</h3>
            <ul role="list" className="glass scroll-rise overflow-hidden rounded-[22px]">
              {discover.map((c) => (
                <li key={c.id} className="group/row flex items-center gap-3.5 ps-3.5">
                  <span aria-hidden className="glass-strong grid size-11 shrink-0 place-items-center rounded-[14px] text-foreground">
                    <Users size={19} />
                  </span>
                  <span className="flex min-w-0 flex-1 items-center gap-3 border-t border-foreground/[0.07] py-3 pe-3.5 group-first/row:border-t-0">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15.5px] leading-snug font-semibold">{c.name}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{c.description || t("groups.community.members", { count: c.members })}</span>
                    </span>
                    {/* A compact Join, so the community's name keeps the room. */}
                    <Button size="sm" variant="glass" className="h-8 shrink-0 px-3.5 text-[13.5px]" onClick={() => void join(c)}>
                      {t("groups.community.joinButton")}
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* Nothing of my own to show while the directory loads: a quiet spinner, not an empty page. */}
        {joined.length === 0 && discover === null && <Loading className="py-16" />}
        {empty && (
          <Empty
            icon={Users}
            art="communities"
            title={t("groups.community.title")}
            text={t("groups.community.empty")}
            action={
              <Button onClick={() => setCreating(true)}>
                <Plus size={15} /> {t("groups.community.new")}
              </Button>
            }
          />
        )}
      </ScrollPage>
      <CreateCommunity open={creating} onClose={() => setCreating(false)} />
    </>
  );
}

export function CommunityDetail({ id }: { id: string }) {
  const { state, act, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const community = state.communities.find((c) => c.id === id);
  const [open, setOpen] = useState<{ id: string; name: string; members: number; joined: boolean; hue: number; encrypted: boolean }[] | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    let alive = true;
    void groupsInCommunity(id).then((list) => alive && setOpen(list));
    return () => {
      alive = false;
    };
  }, [id, state.chats.length]);

  if (!community) {
    return <div className="p-8 text-muted-foreground">{t("groups.community.notFound")}</div>;
  }
  const announcement = state.chats.find((c) => c.id === community.announcementChatId);
  const groups = state.chats.filter((c) => c.communityId === community.id && c.kind === "group" && !c.exited);
  const joinable = (open ?? []).filter((g) => !g.joined);
  const members = announcement?.memberIds.length ?? 0;
  const sealed = community.nameCipher !== undefined;

  // An encrypted group's name is not known to someone outside it, so it is shown as the placeholder (lib/server/engine.ts communityGroups).
  const nameOf = (g: { name: string; encrypted: boolean }) => (g.encrypted ? t("chats.palette.group") : g.name);

  const join = (g: { id: string; name: string; encrypted: boolean }) => {
    act({ type: "members", chatId: g.id, memberIds: [state.me.id], message: null });
    toast(t("groups.community.joined", { name: nameOf(g) }));
  };

  const leave = async () => {
    const res = await joinCommunity(community.id, false);
    if (!res.ok) return toast(errorText(res));
    await sync();
    router.push("/communities");
  };

  return (
    <ScrollPage className="pb-10" edge={false}>
      <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" onClick={() => router.push("/communities")} />
        <h1 className="flex-1 text-[20px] font-bold tracking-[-0.01em]">{t("groups.community.heading")}</h1>
      </header>
      <div className="px-4 md:px-6">
        <div className="relative h-[200px] overflow-hidden rounded-[30px]" style={{ background: hueGradient(community.hue) }}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em]" dir="auto">{community.name}</h2>
            <p className="mt-1 text-[13.5px] text-white/85">
              {t("groups.community.members", { count: members })} · {t("groups.community.groups", { count: groups.length + (announcement ? 1 : 0) })}
            </p>
            {/* A private community's name and description are sealed (lib/e2e/group.ts): said once, quietly, under its name. */}
            {sealed && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-white/80">
                <Lock size={12} strokeWidth={2.2} aria-hidden /> {t("groups.community.privateNote")}
              </p>
            )}
          </div>
        </div>
        {community.description && <p className="px-2 pt-4 text-[15px] leading-relaxed text-muted-foreground" dir="auto">{community.description}</p>}

        <UiGroup title={t("groups.community.groupsTitle")} className="mt-6">
          {announcement && <Row icon={Megaphone} title={announcement.name} subtitle={t("groups.community.announcements")} href={`/chats/${announcement.id}`} />}
          {/* People come into a private community by being added to its announcements, by its admins. */}
          {sealed && announcement && announcement.admins.includes(state.me.id) && (
            <Row icon={UserPlus} title={t("groups.community.addMembers")} subtitle={t("groups.community.addMembersSub")} href={`/chats/${announcement.id}/info`} />
          )}
          {groups.map((g) => (
            <Row key={g.id} icon={Hash} title={g.name} subtitle={t("groups.community.members", { count: g.memberIds.length })} href={`/chats/${g.id}`} />
          ))}
          {joinable.map((g) => (
            <Row key={g.id} icon={Plus} title={nameOf(g)} subtitle={t("groups.community.tapToJoin", { count: g.members })} chevron={false} onClick={() => join(g)} />
          ))}
          {!announcement && groups.length === 0 && joinable.length === 0 && (open === null ? <Loading className="py-5" /> : <p className="px-4 py-5 text-[14px] text-muted-foreground">{t("groups.community.noGroups")}</p>)}
          <Row icon={Plus} title={t("groups.community.newGroup")} href={`/new/group?community=${community.id}`} />
        </UiGroup>

        {community.joined ? (
          <UiGroup className="mb-0">
            <Row icon={LogOut} title={t("groups.community.leaveTitle")} danger chevron={false} onClick={() => setConfirmLeave(true)} />
          </UiGroup>
        ) : (
          <Button className="w-full" onClick={() => void joinCommunity(community.id, true).then(sync)}>
            {t("groups.community.join")}
          </Button>
        )}
      </div>
      <ConfirmSheet
        state={
          confirmLeave
            ? { title: t("groups.community.leaveTitle"), body: t("groups.community.leaveConfirm", { name: community.name }), label: t("groups.community.leave"), danger: true, run: () => void leave() }
            : null
        }
        onClose={() => setConfirmLeave(false)}
      />
    </ScrollPage>
  );
}
