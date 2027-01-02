"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ArrowUp, CalendarPlus, CircleAlert, Mail, Image as ImageIcon, Images, Link2, MapPin, Palette, Trash2, MessageCircleQuestion, Plus, ShoppingBasket, Ticket, UserCheck, UsersRound, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_ASKS_MAX, PLAN_ASK_CHARS, PLAN_BRING_MAX, PLAN_ART, PLAN_COVERS, PLAN_FONTS, PLAN_LINKS_MAX, type PlanLink, PLAN_SPOTS_MAX, PLAN_TIMES_MAX, colourHex, type PlanBody, type PlanPlace } from "@/lib/plans";
import { deviceZone } from "@/lib/events";
import { useI18n } from "./i18n";
import { Button, FloatField, Sheet, Spinner, Switch, Unfold, useReduceMotion } from "./ui";
import { DateTimeCard } from "./schedule";
import { deviceCurrency } from "@/lib/money";
import { SelectField } from "./select-field";
import { browserRegion } from "@/lib/region";
import { InviteScene } from "./invite-scene";
import { InviteStudio, designBody, designOf, type InviteDesign } from "./invite-studio";
import { READY, inviteStyle, sceneOf, sceneStyle, type ReadyLook } from "@/lib/invite-scenes";
import { GIFT_AIMS, GIFT_NAME, GIFT_WAYS, UPI_ID, giftsFrom, type PlanGifts } from "@/lib/plan-gifts";
import { readInvite } from "@/lib/invite-words";
import { haptic } from "@/lib/haptics";
import { COVER_SHELVES, SCENE_COVERS, CoverSwatch, PlanCover, PlanFace, Stepper, coverTint, inkClass, planFontClass, tintFromImage, usePlanPhoto, whenWords } from "./plan-parts";
import { PLACE_ICONS, PlaceMap, PlaceSheet } from "./plan-place";
import { drawPlaceMap } from "./plan-map";
import { planSong } from "./plan-api";
import { linkPreviewFor } from "@/app/actions";

// The form a plan is made and changed with (plan-sheet.tsx in the app, plan-page.tsx for its maker on its page): its cover
// with the name on it as it's typed, the time (or a few to choose between), where, what about, and things to bring.
// Changing a plan keeps what people answered pointing where it did: a time or a thing already in it can be changed but not
// taken out (answers name them by their place in the list), and new ones go on the end.

const HOUR = 3_600_000;
// A plan up to a year ahead (the server keeps one a month past its last time, at most about thirteen months).
const AHEAD = 365 * 24 * HOUR;

// A photo of its maker's own chosen for the background, made ready to go (plan-photos.tsx prepare): it is added to the plan
// as one of its photos once the plan is there, and the plan then names it (PlanBody.photo).
export interface PlanPhotoPick {
  full: Uint8Array<ArrayBuffer>;
  thumb: Uint8Array<ArrayBuffer>;
}

// The pictures that go up with a plan once it is made or saved, each sealed as one of its photos: its background, its
// host's face, and its links' cards (by the link's address). plan-api.ts placeShots sends them and names them in the plan.
export interface PlanShots {
  background?: PlanPhotoPick;
  host?: PlanPhotoPick;
  links?: Record<string, PlanPhotoPick>;
  // The small map of where it is (plan-map.ts).
  map?: PlanPhotoPick;
  // A song of its maker's own (the stretch they chose), and a picture for its link in other apps (that one isn't sealed).
  song?: { bytes: Uint8Array<ArrayBuffer>; name: string };
  card?: Uint8Array<ArrayBuffer>;
}

export function PlanForm({
  initial,
  seed,
  seedPhoto,
  planRef,
  host,
  hostFace,
  submitLabel,
  onSubmit,
}: {
  initial?: PlanBody;
  // A plan to start a new one from (Duplicate): its look, words and questions, with the time still to set.
  seed?: PlanBody;
  // That plan's own photo, opened (a blob: address): the new plan wears a copy of it.
  seedPhoto?: string | null;
  // Who's hosting (their name, colour and photo), for the host tile.
  host?: { name: string; hue: number; photo?: string | null };
  // The host's own photo to put on the plan for everyone with the link (an address this page can read), when they show
  // their photo to everyone. Left out, the plan shows their initials.
  hostFace?: string | null;
  // The plan being changed (its id and key), so its own photo shows while it is.
  planRef?: { id: string; key: string };
  submitLabel: string;
  onSubmit: (plan: PlanBody, shots: PlanShots) => Promise<boolean>;
}) {
  const { t, locale, format } = useI18n();
  const [opened] = useState(() => Date.now());
  const from = initial ?? seed;
  const [title, setTitle] = useState(from?.title ?? "");
  const [details, setDetails] = useState(from?.details ?? "");
  // Where it is: a place found in a search (its kind gives it a picture), or the words an older plan had.
  // (Another plan's map stays with that plan: one started from it draws its own.)
  const [where, setWhere] = useState<PlanPlace | null>(() => {
    const had = from?.where;
    if (!had) return from?.place ? { name: from.place, kind: "pin" } : null;
    if (initial) return had;
    const { map: _theirs, ...rest } = had;
    void _theirs;
    return rest;
  });
  const [placing, setPlacing] = useState(false);
  // The small map of a place found in a search: drawn as the place is picked, shown under its name here, and sent up with
  // the plan. A place the plan already had keeps the map it had.
  const [mapShot, setMapShot] = useState<{ at: string; pick: PlanPhotoPick; url: string } | null>(null);
  const mapWork = useRef<Promise<void> | null>(null);
  const mapDrawn = useRef<{ at: string; pick: PlanPhotoPick } | null>(null);
  const mapAt = where && typeof where.lat === "number" && typeof where.lon === "number" && !where.map ? `${where.lat},${where.lon}` : null;
  useEffect(() => {
    if (!mapAt || !where) return;
    let live = true;
    mapWork.current = drawPlaceMap(where.lat as number, where.lon as number, where.kind === "city")
      .then((jpeg) => {
        if (!live || !jpeg) return;
        mapDrawn.current = { at: mapAt, pick: { full: jpeg, thumb: jpeg } };
        setMapShot({ at: mapAt, pick: mapDrawn.current.pick, url: URL.createObjectURL(new Blob([jpeg], { type: "image/jpeg" })) });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
    // (The place's own point is what it is drawn from.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapAt]);
  const keptMap = usePlanPhoto(planRef?.id ?? "", planRef?.key, where?.map).url;
  const mapUrl = where?.map ? keptMap : mapShot && mapShot.at === mapAt ? mapShot.url : null;
  const [cover, setCover] = useState(from?.cover ?? PLAN_ART);
  const reduce = useReduceMotion();
  // An animated background opens as it is chosen (0: it was the plan's already).
  const [sceneAt, setSceneAt] = useState(0);
  // How it moves, opens, sounds and reads, and its link's picture (invite-studio.tsx).
  const [design, setDesign] = useState<InviteDesign>(() => designOf(from, !initial));
  const change = (c: Partial<InviteDesign>) => setDesign((d) => ({ ...d, ...c }));
  const [studio, setStudio] = useState(false);
  // The background: its own photo (kept as it was, or a new one picked here), or one of the covers.
  const [keepPhoto, setKeepPhoto] = useState(!!initial?.photo);
  const [picked, setPicked] = useState<{ pick: PlanPhotoPick; url: string } | null>(null);
  const [readying, setReadying] = useState(false);
  // A new plan wears the first colour background until its maker chooses one, and its time waits to be set (Date and time).
  const [chosen, setChosen] = useState(!!from);
  const [picking, setPicking] = useState(false);
  const [naming, setNaming] = useState(false);
  const [timeSet, setTimeSet] = useState(!!initial);
  const nameField = useRef<HTMLTextAreaElement>(null);
  // How many times it was asked to go on with something missing.
  const [tries, setTries] = useState(0);
  const noName = tries > 0 && !title.trim();
  const whenRow = useRef<HTMLButtonElement>(null);
  const [timing, setTiming] = useState(false);
  const pickPhoto = useRef<HTMLInputElement>(null);
  const keptUrl = usePlanPhoto(planRef?.id ?? "", planRef?.key, keepPhoto ? initial?.photo : undefined).url;
  const photoUrl = picked?.url ?? (keepPhoto ? keptUrl : null);
  const scene = inviteStyle({ cover, fx: design.fx, open: design.open, shade: design.shade, much: design.much }, !!(photoUrl || picked || keepPhoto));
  // The colour the sheet takes from the photo (the cover's own otherwise).
  const [photoTint, setPhotoTint] = useState<string | null>(null);
  useEffect(() => {
    setPhotoTint(null);
    if (!photoUrl) return;
    let live = true;
    void tintFromImage(photoUrl).then((c) => live && setPhotoTint(c));
    return () => {
      live = false;
    };
  }, [photoUrl]);
  useEffect(() => () => {
    if (picked) URL.revokeObjectURL(picked.url);
  }, [picked]);
  const choosePhoto = async (file: File | undefined) => {
    if (!file) return;
    setReadying(true);
    try {
      const { prepare } = await import("./plan-photos");
      const pick = await prepare(file);
      setPicked({ pick, url: URL.createObjectURL(new Blob([pick.full], { type: "image/jpeg" })) });
      setKeepPhoto(false);
      setChosen(true);
      setPicking(false);
    } catch {
      setFailed(true);
    } finally {
      setReadying(false);
    }
  };
  // Duplicate: the plan it starts from had a photo of its maker's own, so this one starts with a copy (once, when it has opened).
  const seeded = useRef(false);
  useEffect(() => {
    if (!seedPhoto || seeded.current) return;
    seeded.current = true;
    void fetch(seedPhoto)
      .then((r) => r.blob())
      .then((b) => choosePhoto(new File([b], "background.jpg", { type: b.type || "image/jpeg" })))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPhoto]);
  const chooseCover = (i: number) => {
    setCover(i);
    setSceneAt(performance.now() + 250);
    setPicked(null);
    setKeepPhoto(false);
    setChosen(true);
    setPicking(false);
  };
  // Each time with a key of its own, so a card keeps its place in the list as others come and go.
  const nextKey = useRef(0);
  const keyed = (start: number) => ({ key: nextKey.current++, start });
  const [times, setTimes] = useState(() => (initial ? initial.times.map((x) => keyed(x.start)) : [keyed(Math.ceil((opened + HOUR / 2) / HOUR) * HOUR)]));
  const [bring, setBring] = useState<string[]>(from?.bring ?? []);
  const font = design.font;
  const [links, setLinks] = useState<PlanLink[]>(from?.links ?? []);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  // A link as typed, made whole ("open.spotify.com/…" is https://open.spotify.com/…); null when it isn't one.
  const linkOf = (typed: string): string | null => {
    const raw = typed.trim();
    if (!raw || /\s/.test(raw)) return null;
    const url = /^https?:\/\//i.test(raw) ? raw.replace(/^http:/i, "https:") : `https://${raw}`;
    try {
      const u = new URL(url);
      return u.hostname.includes(".") ? u.toString() : null;
    } catch {
      return null;
    }
  };
  // The pictures of links added here, waiting to go up with the plan (by the link's address).
  const [linkShots, setLinkShots] = useState<Record<string, { pick: PlanPhotoPick; url: string }>>({});
  const addLink = () => {
    const url = linkOf(linkUrl);
    if (!url || links.length >= PLAN_LINKS_MAX) return;
    if (!links.some((l) => l.url === url)) setLinks((l) => [...l, typedLink(url)]);
    setLinkUrl("");
    setLinkLabel("");
  };
  const typedLink = (url: string): PlanLink => {
    const label = linkLabel.trim().replace(/\s+/g, " ").slice(0, 60);
    return { url, ...(label ? { label } : {}) };
  };
  // Each link's own card (title, site, picture), read by the server once, a moment after the link is pasted or typed out. The
  // picture is made ready as one of the plan's photos and goes up with the plan, sealed. A page with no card stays a plain link.
  const [cards, setCards] = useState<Record<string, NonNullable<PlanLink["preview"]> | "reading" | null>>({});
  const asked = useRef(new Set<string>());
  const readLink = async (url: string) => {
    if (asked.current.has(url)) return;
    asked.current.add(url);
    setCards((all) => ({ ...all, [url]: "reading" }));
    let read: NonNullable<PlanLink["preview"]> | null = null;
    try {
      const card = await linkPreviewFor(url);
      if (!card?.title) return;
      read = { title: card.title.slice(0, 140), ...(card.site ? { site: card.site.slice(0, 60) } : {}) };
      if (!card.image) return;
      const res = await fetch(card.image, { credentials: "same-origin" });
      if (!res.ok) return;
      const blob = await res.blob();
      const { prepare } = await import("./plan-photos");
      const pick = await prepare(new File([blob], "card.jpg", { type: blob.type || "image/jpeg" }));
      setLinkShots((all) => ({ ...all, [url]: { pick, url: URL.createObjectURL(new Blob([pick.full], { type: "image/jpeg" })) } }));
    } catch {
      // The link stays a plain one.
    } finally {
      setCards((all) => ({ ...all, [url]: read }));
    }
  };
  const typedUrl = linkOf(linkUrl);
  useEffect(() => {
    if (!typedUrl) return;
    const id = window.setTimeout(() => void readLink(typedUrl), 450);
    return () => window.clearTimeout(id);
    // Asked once for each address.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typedUrl]);
  // The links as the plan keeps them: with their cards, and the one still in the field.
  const keptLinks = (): PlanLink[] => {
    const all = typedUrl && links.length < PLAN_LINKS_MAX && !links.some((l) => l.url === typedUrl) ? [...links, typedLink(typedUrl)] : links;
    return all.map((l) => {
      const card = cards[l.url];
      return l.preview || !card || card === "reading" ? l : { ...l, preview: card };
    });
  };
  const [item, setItem] = useState("");
  // Who's coming: others brought along (on for a new plan), a limit on spots, and questions for everyone.
  const [party, setParty] = useState(from ? !!from.party : true);
  const [approve, setApprove] = useState(!!from?.approve);
  const [spots, setSpots] = useState<number | null>(from?.spots ?? null);
  const [asks, setAsks] = useState<string[]>(from?.asks ?? []);
  const [ask, setAsk] = useState("");
  // Cards and gifts (lib/plan-gifts.ts): on, guests send envelopes; and money in them once there is a way to be paid.
  const [gifting, setGifting] = useState(!!from?.gifts);
  const [giftTo, setGiftTo] = useState<PlanGifts>(from?.gifts ?? {});
  const [way, setWay] = useState("");
  const [aim, setAim] = useState("");
  // Guests give in the currency they like; this is only what theirs starts from (rupees for a UPI ID).
  const giftCur = [...(giftTo.ways ?? []), way.trim()].some((w) => UPI_ID.test(w)) ? "INR" : (giftTo.cur ?? deviceCurrency(browserRegion()));
  // One typed and not yet added is kept with the rest.
  const gifts = gifting ? giftsFrom({ ...giftTo, cur: giftCur, ways: [...(giftTo.ways ?? []), way], aims: [...(giftTo.aims ?? []), aim] }) : undefined;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const kept = { times: initial?.times.length ?? 0, bring: initial?.bring.length ?? 0, asks: initial?.asks?.length ?? 0 };

  // A time already in the plan stays where it is; one made now must not have passed.
  const past = times.some((x, i) => i >= kept.times && x.start < opened);
  const noTime = tries > 0 && (!timeSet || past);
  const [said, setSaid] = useState("");
  const say = () => {
    const read = readInvite(said, Date.now());
    if (!read) return;
    haptic("success");
    setTitle(read.title);
    if (read.place) setWhere({ name: read.place, kind: "pin" });
    if (read.start) {
      setTimes([keyed(read.start)]);
      setTimeSet(true);
    }
    chooseCover(read.cover);
    setSaid("");
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  const valid = title.trim().length > 0 && timeSet && !past && !busy && !readying;
  // The page's sheets take the plan's colour (globals.css .invite-sheet); while this one is open, the colour of what is chosen.
  useEffect(() => {
    const root = document.documentElement.style;
    const was = root.getPropertyValue("--plan-sheet");
    root.setProperty("--plan-sheet", (photoUrl && photoTint) || coverTint(cover));
    return () => {
      if (was) root.setProperty("--plan-sheet", was);
      else root.removeProperty("--plan-sheet");
    };
  }, [cover, photoUrl, photoTint]);
  const first = times[0]?.start ?? opened;

  const addItem = () => {
    const words = item.trim().replace(/\s+/g, " ").slice(0, 60);
    if (!words || bring.length >= PLAN_BRING_MAX) return;
    setBring((b) => [...b, words]);
    setItem("");
  };

  const addAsk = () => {
    const words = ask.trim().replace(/\s+/g, " ").slice(0, PLAN_ASK_CHARS);
    if (!words || asks.length >= PLAN_ASKS_MAX) return;
    setAsks((a) => [...a, words]);
    setAsk("");
  };

  const submit = async () => {
    // Something missing: each says so, and the page goes to the first of them.
    if (!title.trim() || !timeSet || past) {
      setTries((n) => n + 1);
      if (!title.trim()) {
        nameField.current?.scrollIntoView({ block: "center", behavior: "smooth" });
        nameField.current?.focus({ preventScroll: true });
      } else whenRow.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (!valid) return;
    setBusy(true);
    setFailed(false);
    // The time its maker had picked stays picked while it is still one of the times.
    const was = initial && initial.fixed !== null ? initial.times[initial.fixed]?.start : undefined;
    const at = was === undefined ? -1 : times.findIndex((x) => x.start === was);
    const plan: PlanBody = {
      v: 1,
      title: title.trim(),
      ...(details.trim() ? { details: details.trim() } : {}),
      ...(where ? { place: where.name, where } : {}),
      ...((initial?.tz ?? deviceZone()) ? { tz: initial?.tz ?? deviceZone() } : {}),
      times: times.map((x) => ({ start: x.start })),
      fixed: times.length === 1 ? 0 : at >= 0 ? at : null,
      bring,
      cover,
      ...designBody(design),
      ...(keptLinks().length ? { links: keptLinks() } : {}),
      ...(party ? { party: true } : {}),
      ...(approve ? { approve: true } : {}),
      ...(spots ? { spots } : {}),
      ...(asks.length ? { asks } : {}),
      ...(gifts ? { gifts } : {}),
      // Its costs' currency (the device's, for a new plan), and what its maker has told everyone, as they were.
      currency: initial?.currency ?? deviceCurrency(browserRegion()),
      ...(initial?.news?.length ? { news: initial.news } : {}),
      ...(keepPhoto && !picked && initial?.photo ? { photo: initial.photo } : {}),
      // Its own photo's colour, for its link's card (the photo itself never goes there).
      ...(photoUrl && colourHex(photoTint) ? { tint: colourHex(photoTint) } : keepPhoto && !picked && initial?.tint ? { tint: initial.tint } : {}),
    };
    // The pictures that go up with it: its background, its links' cards, and its host's face (once: a plan that has one keeps it).
    const shots: PlanShots = {};
    if (picked) shots.background = picked.pick;
    if (design.tune === "own" && design.song?.bytes) shots.song = { bytes: design.song.bytes, name: design.song.name };
    if (design.picture) shots.card = design.picture.bytes;
    // Its map, if the place was picked a moment ago and is still being drawn: waited for, a few seconds at most.
    if (mapAt && mapDrawn.current?.at !== mapAt && mapWork.current) await Promise.race([mapWork.current, new Promise((r) => setTimeout(r, 5000))]);
    if (mapAt && mapDrawn.current?.at === mapAt) shots.map = mapDrawn.current.pick;
    for (const l of keptLinks()) if (linkShots[l.url] && !l.preview?.photo) (shots.links ??= {})[l.url] = linkShots[l.url].pick;
    if (initial?.hostPhoto) plan.hostPhoto = initial.hostPhoto;
    else if (hostFace) {
      try {
        const res = await fetch(hostFace, { credentials: "same-origin" });
        if (res.ok) {
          const blob = await res.blob();
          const { prepare } = await import("./plan-photos");
          shots.host = await prepare(new File([blob], "host.jpg", { type: blob.type || "image/jpeg" }));
        }
      } catch {
        // Its host is shown by their initials.
      }
    }
    const ok = await onSubmit(plan, shots);
    setBusy(false);
    if (!ok) setFailed(true);
  };

  // The backgrounds to choose from: in the sheet a new plan's first is added from, and in the studio.
  const wear = (look: ReadyLook) => {
    haptic("success");
    chooseCover(look.cover);
    change({ fx: look.fx, open: look.open, shade: look.shade, much: undefined, font: look.font, ink: look.ink || undefined, ...(design.tune === "own" ? {} : { tune: look.tune }) });
  };
  const backgrounds = () => (
    <div className="flex flex-col gap-6" data-plan-backgrounds>
      {/* Your own first: a white round with the picture inside in colour, named under. */}
      <div className="flex gap-5 px-1">
        <button type="button" onClick={() => pickPhoto.current?.click()} className="flex min-w-[68px] flex-col items-center gap-2 transition-[scale] active:scale-[0.94]" data-plan-own-photo>
          <span className="grid size-[66px] place-items-center rounded-full bg-white text-[#1e7bf2]">
            <Images size={28} strokeWidth={1.9} aria-hidden />
          </span>
          <span className="text-[15px]">{t("media.attach.photos")}</span>
        </button>
        {photoUrl && (
          <span className="flex min-w-[68px] flex-col items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="" className="size-[66px] rounded-full object-cover shadow-[0_0_0_2px_var(--background),0_0_0_4.5px_var(--foreground)]" />
            <span className="text-[15px]">{t("chats.plan.cover")}</span>
          </span>
        )}
        {photoUrl && (
          <button type="button" onClick={() => chooseCover(cover)} className="flex min-w-[68px] flex-col items-center gap-2 transition-[scale] active:scale-[0.94]">
            <span className="grid size-[66px] place-items-center rounded-full bg-foreground/[0.12] text-(--danger)">
              <Trash2 size={26} strokeWidth={1.9} aria-hidden />
            </span>
            <span className="text-[15px]">{t("media.photo.remove")}</span>
          </button>
        )}
        <input ref={pickPhoto} type="file" accept="image/*" className="hidden" onChange={(e) => { void choosePhoto(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {/* Whole designs, each alive with its own name on it: one tap wears all of it. */}
      <div className="flex flex-col gap-2.5" data-plan-ready>
        <h3 className="px-1 text-[22px] leading-7 font-bold tracking-[-0.015em]">{t("settings.search.suggested")}</h3>
        <div role="radiogroup" aria-label={t("settings.search.suggested")} className="-mx-4 grid grid-flow-col gap-2.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:-mx-5 md:px-5" style={{ gridAutoColumns: "150px" }}>
          {READY.map((look, i) => (
            <button
              key={look.cover}
              type="button"
              role="radio"
              aria-checked={chosen && !photoUrl && cover === look.cover && design.fx === look.fx && design.open === look.open}
              aria-label={`${t("settings.search.suggested")} ${format.number(i + 1)}`}
              data-plan-look={i}
              onClick={() => wear(look)}
              className={cn("relative h-[236px] w-full overflow-hidden rounded-[22px] text-white transition-[scale,box-shadow] duration-200 active:scale-[0.96]", chosen && !photoUrl && cover === look.cover && design.fx === look.fx && design.open === look.open && "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]")}
            >
              <InviteScene look={{ scene: sceneOf(look.cover), fx: look.fx, open: "none", much: 1, ...(look.shade ? { shade: look.shade } : {}) }} cover={look.cover} openedAt={0} still={reduce} small />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(180deg,transparent,rgb(0_0_0/0.62))]" />
              <span className={cn("absolute inset-x-2.5 bottom-3.5 line-clamp-3 pb-0.5 text-center text-[19px] leading-[1.16]! break-words", planFontClass(look.font), inkClass(look.ink))} dir="auto">{title.trim() || t("chats.plan.name")}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2.5" data-plan-scenes>
        <h3 className="px-1 text-[22px] leading-7 font-bold tracking-[-0.015em]">{t("thread.stickerMaker.moving")}</h3>
        <div role="radiogroup" aria-label={t("thread.stickerMaker.moving")} className="-mx-4 grid grid-flow-col gap-2.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:-mx-5 md:px-5" style={{ gridAutoColumns: "132px" }}>
          {SCENE_COVERS.map((i) => (
            <SceneTile key={i} cover={i} on={chosen && !photoUrl && cover === i} label={`${t("thread.stickerMaker.moving")} ${format.number(i - SCENE_COVERS[0] + 1)}`} onPick={() => chooseCover(i)} />
          ))}
        </div>
      </div>
      {COVER_SHELVES.map((shelf) => (
        <div key={shelf.name} className="flex flex-col gap-2.5">
          <h3 className="px-1 text-[22px] leading-7 font-bold tracking-[-0.015em]">{t(shelf.name)}</h3>
          <div role="radiogroup" aria-label={t(shelf.name)} className={cn("-mx-4 grid grid-flow-col gap-2.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:-mx-5 md:px-5", shelf.covers.length > 5 ? "grid-rows-2" : "grid-rows-1")} style={{ gridAutoColumns: "max-content" }}>
            {shelf.covers.map((i) => (
              <CoverSwatch key={i} cover={i} on={chosen && !photoUrl && cover === i} label={`${t("chats.plan.cover")} ${format.number(i + 1)}`} onPick={() => chooseCover(i)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
  const field = "field h-[50px] px-5 text-[15px] outline-none placeholder:text-muted-foreground";
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-3 px-4 pb-4 md:px-5">
        {/* The background, full across the top and melting into the sheet as Apple Invites' does, with the button that adds or
            changes it. The name's tile rides up over its foot. */}
        <PlanCover
          cover={cover}
          photo={photoUrl}
          className={cn(
            "-mx-4 -mb-[58px] flex flex-col items-center gap-3 transition-[background,height] duration-500 [mask-image:linear-gradient(180deg,black_52%,transparent)] md:-mx-5",
            chosen ? "h-[320px] justify-center pt-6" : "h-[250px] justify-center pb-8",
          )}
        >
          {/* An animated one is alive here too, as it will be once it is opened. */}
          {scene && !studio && <InviteScene key={cover} look={scene} cover={cover} photo={photoUrl} openedAt={sceneAt} still={reduce} />}
          {!chosen && (
            <span aria-hidden className="grid size-[62px] place-items-center rounded-full bg-black/16">
              <ImageIcon size={27} strokeWidth={1.8} />
            </span>
          )}
          <button type="button" onClick={() => (chosen ? setStudio(true) : setPicking(true))} aria-haspopup="dialog" className={cn("flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-white backdrop-blur-md transition-[background-color,scale] active:scale-[0.95]", chosen ? "bg-black/34" : "bg-black/16")} data-plan-background>
            {readying ? <Spinner size={15} /> : chosen && <Palette size={17} strokeWidth={2} aria-hidden />}
            {t(chosen ? "chats.plan.design" : "chats.plan.addBackground")}
          </button>
        </PlanCover>
        {/* Add background: a sheet of its own over this one. Choosing puts it away, and the plan takes the picture and its colour. */}
        <Sheet open={picking} onClose={() => setPicking(false)} title={t("chats.plan.addBackground")} layer="z-[60]" className="h-[calc(100dvh-max(76px,env(safe-area-inset-top)_+_56px))] md:h-[min(720px,86vh)]">
          <div className="px-4 pb-8 md:px-5">{backgrounds()}</div>
        </Sheet>
        <InviteStudio
          open={studio}
          onClose={() => { setStudio(false); setSceneAt(0); }}
          plan={{
            body: { v: 1, title: title.trim(), times: times.map((x) => ({ start: x.start })), fixed: times.length === 1 ? 0 : null, bring: [], cover, ...(where ? { place: where.name } : {}), ...((initial?.tz ?? deviceZone()) ? { tz: initial?.tz ?? deviceZone() } : {}), ...(photoUrl ? { photo: "own", ...(colourHex(photoTint) ? { tint: colourHex(photoTint) } : {}) } : {}) } as PlanBody,
            id: planRef?.id,
            when: timeSet && times.length === 1 ? whenWords({ start: first }, locale, format) : "",
            host: host ?? { name: "", hue: 250 },
            photo: photoUrl,
            readSong: async () => (planRef && design.song?.id ? planSong(planRef.id, planRef.key, design.song.id) : null),
          }}
          design={design}
          onDesign={change}
          backgrounds={backgrounds}
        />

        {/* A new one can start from a line: what it is, when and where, read here into the parts below (lib/invite-words.ts), with
            the animated background that suits it. Said, it has done its work and folds away. */}
        <AnimatePresence initial={false}>
          {!from && !title && !where && !timeSet && (
            <Unfold key="say">
              <div className="glass mb-0 flex items-end gap-2 rounded-[28px] py-2 ps-[18px] pe-2" data-plan-say>
                <textarea
                  value={said}
                  onChange={(e) => setSaid(e.target.value.replace(/\n/g, " ").slice(0, 400))}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); say(); } }}
                  placeholder={t("chats.plan.describe")}
                  aria-label={t("chats.plan.describe")}
                  rows={1}
                  dir="auto"
                  enterKeyHint="go"
                  className="[field-sizing:content] max-h-28 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-[11px] text-[16px] leading-[22px] outline-none placeholder:text-muted-foreground"
                />
                <button type="button" onClick={say} disabled={!said.trim()} aria-label={t("common.done")} className="metal grid size-11 shrink-0 place-items-center rounded-full transition-[scale,opacity] active:scale-90 disabled:opacity-40" data-plan-say-go>
                  <ArrowUp size={20} strokeWidth={2.3} aria-hidden />
                </button>
              </div>
            </Unfold>
          )}
        </AnimatePresence>
        {/* Its name, when and where: one tile, a fine line between each. */}
        <div className="glass flex flex-col rounded-[28px]">
          <div className={cn("flex flex-col gap-3 px-[18px] pt-[22px]", naming || title.trim() ? "pb-3.5" : "pb-[22px]")}>
            <textarea
              ref={nameField}
              value={title}
              onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
              onFocus={() => setNaming(true)}
              onBlur={() => setNaming(false)}
              placeholder={t("chats.plan.name")}
              aria-label={t("chats.plan.name")}
              maxLength={120}
              rows={1}
              dir="auto"
              enterKeyHint="done"
              className={cn("w-full resize-none bg-transparent text-center text-[34px] leading-[1.12] outline-none [field-sizing:content] placeholder:text-foreground/50", planFontClass(font), title && inkClass(design.ink), noName && "placeholder:text-(--danger)")}
              aria-invalid={noName || undefined}
            />
            <Missing show={noName} asked={tries} />
            {/* The style the name is set in, there from the first of its letters on: each choice shows itself. */}
            <AnimatePresence initial={false}>
              {(naming || !!title.trim()) && (
                <Unfold key="fonts">
                  <div role="radiogroup" aria-label={t("chats.plan.titleStyle")} className="-mx-[18px] flex gap-2 overflow-x-auto px-[18px] py-0.5 [scrollbar-width:none]">
                    {Array.from({ length: PLAN_FONTS }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        role="radio"
                        aria-checked={font === i}
                        aria-label={`${t("chats.plan.titleStyle")} ${format.number(i + 1)}`}
                        // The field keeps the keys up while a style is tried.
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => change({ font: i })}
                        className={cn("h-[42px] w-[68px] shrink-0 rounded-[14px] text-[18px] leading-none transition-[background-color,scale] active:scale-95", planFontClass(i), font === i ? "metal" : "glass-tile")}
                      >
                        Aa
                      </button>
                    ))}
                  </div>
                </Unfold>
              )}
            </AnimatePresence>
          </div>
          <div className="h-px bg-foreground/[0.09]" />
          <button ref={whenRow} type="button" onClick={() => { setTiming((v) => !v); setTimeSet(true); }} aria-expanded={timing} className="scroll-mt-20 flex flex-col items-center gap-[5px] px-[18px] py-[15px] text-center transition-[background-color] active:bg-foreground/[0.04]" data-plan-when>
            <CalendarPlus size={20} strokeWidth={1.8} aria-hidden className="text-(--plan-accent,currentColor) opacity-90" />
            <span className={cn("text-[17px] leading-[22px]", timeSet && "font-medium", noTime && "text-(--danger)")} suppressHydrationWarning>
              {!timeSet ? t("chats.plan.dateTime") : times.length > 1 ? t("chats.plan.finding") : whenWords({ start: first }, locale, format)}
            </span>
            <Missing show={noTime} asked={tries} />
          </button>
          <AnimatePresence initial={false}>
            {timing && (
              <Unfold key="times" className="flex flex-col px-3 pb-3">
                {/* The time, or a few for people to choose between. Each card has room above it for its remove button. */}
                <ul className="flex flex-col gap-0.5">
                  <AnimatePresence initial={false}>
                    {times.map((x, i) => (
                      <Unfold key={x.key} as="li" className="relative pt-1.5" data-fold-slide="">
                        <DateTimeCard
                          value={x.start}
                          min={Math.min(opened, x.start)}
                          max={opened + AHEAD}
                          onChange={(start) => setTimes((all) => all.map((y) => (y.key === x.key ? { ...y, start } : y)))}
                        />
                        {times.length > 1 && i >= kept.times && (
                          <button
                            type="button"
                            aria-label={t("common.delete")}
                            onClick={() => setTimes((all) => all.filter((y) => y.key !== x.key))}
                            className="absolute -end-1.5 top-0 grid size-6 place-items-center rounded-full metal transition-transform active:scale-90"
                          >
                            <X size={13} strokeWidth={2.6} aria-hidden />
                          </button>
                        )}
                      </Unfold>
                    ))}
                  </AnimatePresence>
                </ul>
                {times.length < PLAN_TIMES_MAX && (
                  <button
                    type="button"
                    onClick={() => setTimes((all) => (all.length >= PLAN_TIMES_MAX ? all : [...all, keyed((all[all.length - 1]?.start ?? first) + 24 * HOUR)]))}
                    className="mt-2 flex h-[52px] items-center gap-2.5 rounded-[18px] glass-tile px-4 text-[17px] transition-[background-color] hover:bg-foreground/[0.11]"
                  >
                    <CalendarPlus size={19} strokeWidth={1.9} aria-hidden /> {t("chats.plan.addTime")}
                  </button>
                )}
              </Unfold>
            )}
          </AnimatePresence>
          <div className="h-px bg-foreground/[0.09]" />
          <button type="button" onClick={() => setPlacing(true)} aria-haspopup="dialog" className="flex flex-col items-center gap-[5px] px-[18px] py-[15px] text-center transition-[background-color] active:bg-foreground/[0.04]" data-plan-where>
            {(() => {
              const Glyph = PLACE_ICONS[where?.kind ?? "pin"];
              return <Glyph size={20} strokeWidth={1.8} aria-hidden className="text-(--plan-accent,currentColor) opacity-90" />;
            })()}
            <span className={cn("max-w-full truncate text-[17px] leading-[22px]", where && "font-medium")} dir="auto">{where?.name ?? t("thread.preview.location")}</span>
            {where?.detail && <span className="-mt-0.5 max-w-full truncate text-[13px] leading-[18px] text-muted-foreground" dir="auto">{where.detail}</span>}
            {where && mapUrl && <PlaceMap src={mapUrl} kind={where.kind} className="mt-2 w-full" />}
          </button>
          <PlaceSheet open={placing} onClose={() => setPlacing(false)} value={where} onPick={setWhere} />
        </div>

        {/* Who's hosting, and what it's about. */}
        <div className="glass flex flex-col items-center gap-1.5 rounded-[28px] px-[18px] py-[18px] text-center">
          {host && <PlanFace name={host.name} hue={host.hue} photo={host.photo ?? hostFace ?? null} size={38} />}
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={t("chats.plan.addDescription")}
            aria-label={t("chats.plan.addDescription")}
            maxLength={1000}
            rows={1}
            dir="auto"
            className="w-full resize-none bg-transparent text-center text-[17px] leading-[22px] outline-none [field-sizing:content] placeholder:text-foreground/60"
          />
        </div>

        {/* Things to bring: people say which they'll bring on the plan's page. */}
        <div className="glass flex flex-col gap-3 rounded-[28px] px-3.5 pt-4 pb-3.5">
          <p className="flex items-center gap-2.5 px-1.5 text-[17px] leading-[22px] font-semibold">
            <ShoppingBasket size={19} strokeWidth={1.9} aria-hidden className="shrink-0 opacity-85" />
            {t("chats.plan.bring")}
          </p>
          {bring.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {bring.map((b, i) => (
                <li key={`${i}:${b}`} className="flex h-8 max-w-full items-center gap-1 rounded-full bg-foreground/[0.07] ps-3 pe-1 text-[13px] font-medium">
                  <span className="min-w-0 truncate" dir="auto">{b}</span>
                  {i >= kept.bring ? (
                    <button type="button" aria-label={`${t("common.delete")}: ${b}`} onClick={() => setBring((all) => all.filter((_, j) => j !== i))} className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08]">
                      <X size={13} strokeWidth={2.2} aria-hidden />
                    </button>
                  ) : (
                    <span className="w-2" />
                  )}
                </li>
              ))}
            </ul>
          )}
          {bring.length < PLAN_BRING_MAX && (
            <AddField value={item} onValue={setItem} onAdd={addItem} hint={t("chats.plan.bringItem")} label={t("chats.plan.bringItem")} max={60} />
          )}
        </div>

        {/* Links for everyone going: a playlist, tickets, a registry, where to park. */}
        <div className="glass flex flex-col gap-3 rounded-[28px] px-3.5 pt-4 pb-3.5">
          <p className="flex items-center gap-2.5 px-1.5 text-[17px] leading-[22px] font-semibold">
            <Link2 size={19} strokeWidth={1.9} aria-hidden className="shrink-0 opacity-85" />
            {t("chats.plan.links")}
          </p>
          {links.map((l, i) => (
            <LinkPreviewCard key={l.url} link={l} card={l.preview ?? cards[l.url]} shot={linkShots[l.url]?.url} onRemove={() => setLinks((all) => all.filter((_, j) => j !== i))} />
          ))}
          {links.length < PLAN_LINKS_MAX && (
            <div className="flex flex-col gap-2">
              <input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder={t("chats.plan.linkUrl")}
                aria-label={t("chats.plan.linkUrl")}
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={600}
                className="field h-[50px] min-w-0 px-5 text-[16px] outline-none placeholder:text-muted-foreground"
              />
              {typedUrl && cards[typedUrl] && <LinkPreviewCard link={typedLink(typedUrl)} card={cards[typedUrl]} shot={linkShots[typedUrl]?.url} />}
              {!!linkUrl.trim() && (
                <div className="flex items-center gap-2">
                  <input
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        addLink();
                      }
                    }}
                    placeholder={t("chats.plan.linkLabel")}
                    aria-label={t("chats.plan.linkLabel")}
                    maxLength={60}
                    enterKeyHint="done"
                    dir="auto"
                    className="field h-[50px] min-w-0 flex-1 px-5 text-[16px] outline-none placeholder:text-muted-foreground"
                  />
                  <button type="button" aria-label={t("chats.plan.addLink")} disabled={!linkOf(linkUrl)} onClick={addLink} className="grid size-[50px] shrink-0 place-items-center rounded-full metal transition-[opacity,scale] active:scale-95 disabled:opacity-35">
                    <Plus size={20} strokeWidth={2.4} aria-hidden />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Who's coming: people bringing others along, a limit on spots, and questions everyone answers. */}
        <div className="glass flex flex-col rounded-[24px] px-4 py-1">
          <div className="flex min-h-[52px] items-center gap-3">
            <UsersRound size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-[15px]">{t("chats.plan.party")}</span>
            <Switch checked={party} onChange={setParty} label={t("chats.plan.party")} />
          </div>
          <div className="h-px bg-foreground/[0.07]" />
          <div className="flex min-h-[52px] items-center gap-3" data-plan-approve>
            <UserCheck size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-[15px]">{t("chats.plan.approve")}</span>
            <Switch checked={approve} onChange={setApprove} label={t("chats.plan.approve")} />
          </div>
          <div className="h-px bg-foreground/[0.07]" />
          <div className="flex min-h-[52px] items-center gap-3">
            <Ticket size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-[15px]">{t("chats.plan.spots")}</span>
            <Switch checked={spots !== null} onChange={(on) => setSpots(on ? 10 : null)} label={t("chats.plan.spots")} />
          </div>
          <AnimatePresence initial={false}>
            {spots !== null && (
              <Unfold key="spots" className="flex items-center justify-end pb-3">
                <Stepper value={spots} min={2} max={PLAN_SPOTS_MAX} onChange={setSpots} fewer={t("chats.plan.fewer")} more={t("chats.plan.more")} />
              </Unfold>
            )}
          </AnimatePresence>
        </div>

        {/* Cards and gifts: guests send an envelope from the invite (plan-gift.tsx), and money in it straight to its maker. */}
        <div className="glass flex flex-col rounded-[24px] px-4 py-1" data-plan-gifts-form={gifting ? "on" : "off"}>
          <div className="flex min-h-[60px] items-center gap-3 py-2">
            <Mail size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px]">{t("chats.plan.giftTitle")}</span>
            </span>
            <Switch checked={gifting} onChange={setGifting} label={t("chats.plan.giftTitle")} />
          </div>
          <AnimatePresence initial={false}>
            {gifting && (
              <Unfold key="gifts">
                <div className="flex flex-col gap-2.5 pt-1.5 pb-3.5">
                  <p className="text-[15px] font-semibold">{t("chats.plan.giftWays")}</p>
                  {giftTo.ways?.map((w) => <GiftLine key={w} text={w} onRemove={() => setGiftTo((g) => ({ ...g, ways: g.ways?.filter((x) => x !== w) }))} />)}
                  {(giftTo.ways?.length ?? 0) < GIFT_WAYS && <AddField value={way} onValue={setWay} onAdd={() => { if (!way.trim()) return; setGiftTo((g) => ({ ...g, ways: [...new Set([...(g.ways ?? []), way.trim()])] })); setWay(""); }} hint={t("chats.plan.payToHint")} label={t("chats.plan.giftWays")} max={200} />}
                  <FloatField id="plan-gift-name" label={t("chats.plan.giftBank")} value={giftTo.name ?? ""} onChange={(name) => setGiftTo((g) => ({ ...g, name }))} maxLength={GIFT_NAME} dir="auto" autoComplete="name" />
                  <p className="pt-1.5 text-[15px] font-semibold">{t("chats.plan.giftAims")}</p>
                  {giftTo.aims?.map((a) => <GiftLine key={a} text={a} onRemove={() => setGiftTo((g) => ({ ...g, aims: g.aims?.filter((x) => x !== a) }))} />)}
                  {(giftTo.aims?.length ?? 0) < GIFT_AIMS && <AddField value={aim} onValue={setAim} onAdd={() => { if (!aim.trim()) return; setGiftTo((g) => ({ ...g, aims: [...new Set([...(g.aims ?? []), aim.trim()])] })); setAim(""); }} hint={t("chats.plan.giftAimsHint")} label={t("chats.plan.giftAims")} max={40} />}
                </div>
              </Unfold>
            )}
          </AnimatePresence>
        </div>

        <div className="glass flex flex-col gap-3 rounded-[28px] px-3.5 pt-4 pb-3.5">
          <p className="flex items-center gap-2.5 px-1.5 text-[17px] leading-[22px] font-semibold">
            <MessageCircleQuestion size={19} strokeWidth={1.9} aria-hidden className="shrink-0 opacity-85" />
            {t("chats.plan.ask")}
          </p>
          {asks.length > 0 && (
            <ul className="flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {asks.map((a, i) => (
                  <Unfold as="li" key={`${i}:${a}`}>
                    {/* As each guest will meet it, with the place for their answer under it. */}
                    <span className="relative flex flex-col gap-[9px] rounded-[20px] glass-tile ps-4 pe-3 pt-[13px] pb-3">
                      <span className="pe-9 text-[16px] leading-[21px] font-semibold break-words" dir="auto">{a}</span>
                      <span aria-hidden className="flex h-[38px] items-center rounded-[13px] bg-foreground/[0.06] px-[13px] text-[15px] text-muted-foreground/60">{t("chats.plan.yourReply")}</span>
                      {i >= kept.asks ? (
                        <button type="button" aria-label={`${t("common.delete")}: ${a}`} onClick={() => setAsks((all) => all.filter((_, j) => j !== i))} className="absolute end-1.5 top-1.5 grid size-[34px] place-items-center rounded-full text-muted-foreground transition-transform active:scale-90">
                          <X size={15} strokeWidth={2.2} aria-hidden />
                        </button>
                      ) : null}
                    </span>
                  </Unfold>
                ))}
              </AnimatePresence>
            </ul>
          )}
          {asks.length < PLAN_ASKS_MAX && (
            <AddField value={ask} onValue={setAsk} onAdd={addAsk} hint={t("chats.plan.askHint")} label={t("chats.plan.ask")} max={PLAN_ASK_CHARS} />
          )}
        </div>
      </div>
      <div className="sheet-bar flex flex-col gap-2">
        {(past || failed) && (
          <p role="alert" className="text-center text-[12px] leading-snug text-(--danger)">
            {failed ? t("chats.plan.failed") : t("thread.event.past")}
          </p>
        )}
        <Button className="w-full" disabled={busy || readying} onClick={() => void submit()} data-plan-submit>
          {busy ? <Spinner size={16} /> : submitLabel}
        </Button>
      </div>
    </div>
  );
}

// One way to be paid, or one thing gifts go towards, with a way to take it out.
function GiftLine({ text, onRemove }: { text: string; onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <span className="flex min-h-[46px] items-center gap-2 rounded-[20px] glass-tile ps-4 pe-1.5 text-[15px]" data-plan-gift-line>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]" dir="auto">{text}</span>
      <button type="button" aria-label={`${t("common.delete")}: ${text}`} onClick={onRemove} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-transform active:scale-90"><X size={15} strokeWidth={2.2} aria-hidden /></button>
    </span>
  );
}

// A link's card as the plan's page will show it: its picture across the top, what it is and where it goes. A grey band stands
// where the picture will be while the page is read.
// What is missing, said under it, with a small shake each time it is asked for again.
function Missing({ show, asked }: { show: boolean; asked: number }) {
  const { t } = useI18n();
  return (
    <AnimatePresence initial={false}>
      {show && (
        <Unfold key="missing">
          <span key={asked} role="alert" className="missing flex items-center justify-center gap-1.5 pt-0.5 text-[14px] leading-[18px] font-semibold text-(--danger)" data-plan-missing>
            <CircleAlert size={15} strokeWidth={2.1} aria-hidden /> {t("chats.plan.missing")}
          </span>
        </Unfold>
      )}
    </AnimatePresence>
  );
}

function LinkPreviewCard({ link, card, shot, onRemove }: { link: PlanLink; card?: PlanLink["preview"] | "reading" | null; shot?: string; onRemove?: () => void }) {
  const { t } = useI18n();
  const reading = card === "reading";
  const read = card && card !== "reading" ? card : null;
  const site = new URL(link.url).hostname.replace(/^www\./, "");
  return (
    <div className="relative overflow-hidden rounded-[18px] glass-tile" data-plan-link-row>
      {shot ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shot} alt="" className="aspect-[1.91] w-full object-cover" data-plan-link-shot />
      ) : (
        reading && <span aria-hidden className="block aspect-[1.91] w-full animate-pulse bg-foreground/[0.09]" />
      )}
      <div className={cn("flex items-center gap-3 px-3.5 pt-[11px] pb-3", !shot && !reading && onRemove && "pe-12")}>
        {!shot && !reading && <Link2 size={19} strokeWidth={1.9} aria-hidden className="shrink-0 opacity-80" />}
        <span className="min-w-0 flex-1" dir="auto">
          <span className="line-clamp-2 text-[15.5px] leading-5 font-semibold">{link.label ?? read?.title ?? site}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{read?.site ?? site}</span>
        </span>
      </div>
      {onRemove && (
        <button type="button" aria-label={`${t("common.delete")}: ${link.label ?? link.url}`} onClick={onRemove} className={cn("absolute end-2 top-2 grid size-8 place-items-center rounded-full text-white transition-transform active:scale-90", (shot || reading) && "bg-black/45")}>
          <X size={16} strokeWidth={2.2} aria-hidden />
        </button>
      )}
    </div>
  );
}

// The field at the foot of a list, to add one more: its plus comes in as there is something to add.
function AddField({ value, onValue, onAdd, hint, label, max }: { value: string; onValue: (v: string) => void; onAdd: () => void; hint: string; label: string; max: number }) {
  const ready = !!value.trim();
  return (
    <div className="field flex h-[50px] items-center gap-2 ps-5 pe-1.5">
      <input
        value={value}
        onChange={(e) => onValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onAdd();
          }
        }}
        placeholder={hint}
        aria-label={label}
        maxLength={max}
        enterKeyHint="done"
        dir="auto"
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
      />
      <button type="button" aria-label={hint} disabled={!ready} onClick={onAdd} className={cn("grid size-[38px] shrink-0 place-items-center rounded-full metal transition-[opacity,scale] duration-200", ready ? "scale-100 opacity-100 active:scale-90" : "scale-[0.6] opacity-0")}>
        <Plus size={19} strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  );
}

// An animated background on its shelf: a tile of its own, moving while it is in sight.
function SceneTile({ cover, on, label, onPick }: { cover: number; on: boolean; label: string; onPick: () => void }) {
  const reduce = useReduceMotion();
  const scene = sceneOf(cover);
  if (!scene) return null;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      aria-label={label}
      onClick={onPick}
      data-plan-scene={cover}
      className={cn("relative h-[212px] w-full overflow-hidden rounded-[20px] transition-[scale,box-shadow] duration-200 active:scale-[0.96]", on && "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]")}
    >
      <InviteScene look={{ scene, ...sceneStyle(scene), much: 1 }} cover={cover} openedAt={0} still={reduce} small />
    </button>
  );
}
