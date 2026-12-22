"use client";

import type { PresenceMode } from "@/lib/types";
import { RangeWithPreview } from "./slide-preview";
import { retrySealedImage } from "./sealed-retry";
import { bannerTone } from "./banner-tone";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useEffectEvent, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { Camera, Eye, Film, ImagePlus, Trash2, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import type { Key } from "@/lib/i18n";
import { useI18n } from "./i18n";
import { useApp, useAppMaybe, uid } from "./provider";
import { fade, ActionMenu, Avatar, Button, IconButton, revealWhenLoaded, spring, settleSpring, sheetSpring, useIsDesktop, useIsComputer, useLayer, useMounted, useReduceMotion, type MenuItem, ConfirmSheet } from "./ui";
import { MotionMaker } from "./motion-maker";
import { MOTION_MIME, isMotionPath, photoPath } from "@/lib/photo-path";
import { dataUrlToBlob, uploadBlob } from "./upload";
import { lazyPart, whenIdle } from "./lazy";
import { PlusSheet, usePlus, usePlusOffered } from "./plus";

// The full-screen viewer opens when the photo is tapped, so it loads then (fetched once the screen has settled, so the first
// tap doesn't wait). The Settings home and setup show a photo without loading the viewer.
const loadViewer = () => import("./viewer");
// A picture with no photo opens large (initials, a colour banner) from its own small module, loaded at the first press.
export const loadExpand = () => import("./expand-look");
export const ExpandLook = lazyPart(() => loadExpand().then((m) => m.ExpandLook));
const PhotoViewer = lazyPart(() => loadViewer().then((m) => m.PhotoViewer));

// A photo is cropped in the browser to a square JPEG of at most this many pixels, then uploaded.
const PHOTO_SIDE = 512;
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
// The server takes up to 512 KB; staying under it leaves room for the base64 wrapping.
const MAX_JPEG_BYTES = 480 * 1024;
const MAX_ZOOM = 4;
// The crop circle's share of the stage's shorter side. The rest shows, dimmed, what falls outside it.
const CIRCLE = 0.84;
// A banner is cropped to three to one, and saved at most this wide. Its frame takes this share of the stage.
const BANNER_ASPECT = 3;
const BANNER_WIDTH = 1200;
const BANNER_RADIUS = 22;
const BANNER_SHARE = 0.9;
// A sealed photo goes up encrypted in one request (lib/e2e/media.ts), and this browser keeps its key to seal its reference.
const SEALED_UPLOAD = { encrypt: true, once: true } as const;

export interface Picked {
  bmp: ImageBitmap;
  url: string;
}

// A new picture is loaded (and, sealed, opened) here before it takes the old one's place, so the circle goes straight from what
// it showed to the new picture, rather than standing empty and grey while the new one comes down. The cropper's Saving stays up
// meanwhile. A few seconds at most: on a slow network it then arrives as any picture does.
async function warmPicture(path: string, moving: boolean): Promise<void> {
  const load = moving
    ? fetch(path, { credentials: "same-origin" }).then((r) => (r.ok ? r.blob() : null))
    : (() => {
        const img = new Image();
        img.src = path;
        return img.decode();
      })();
  await Promise.race([load.catch(() => undefined), new Promise((done) => setTimeout(done, 4000))]);
}

// A photo file, read upright for the cropper. Null when the browser can't read it.
export async function readPicked(file: File): Promise<Picked | null> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { bmp, url: URL.createObjectURL(file) };
  } catch {
    return null;
  }
}

// What the cropper hands back: its longest side at most, and its largest size. A profile photo and a banner have their own;
// a chat's background photo is kept at up to 4K.
export interface CropOutput {
  side: number;
  maxBytes: number;
}

// Whose photo it is. Each has its own words, since languages don't build "View group photo" the same way.
type PhotoSubject = "profile" | "group" | "channel";

const SUBJECT = {
  profile: { title: "media.photo.profile", view: "media.photo.viewProfile", add: "media.photo.addProfile", change: "media.photo.changeProfile", remove: "media.photo.removeProfile" },
  group: { title: "media.photo.group", view: "media.photo.viewGroup", add: "media.photo.addGroup", change: "media.photo.changeGroup", remove: "media.photo.removeGroup" },
  channel: { title: "media.photo.channel", view: "media.photo.viewChannel", add: "media.photo.addChannel", change: "media.photo.changeChannel", remove: "media.photo.removeChannel" },
} as const satisfies Record<PhotoSubject, Record<string, Key>>;

// ----- The editable photo: shown big on a profile or group info screen -----

export function EditablePhoto({
  name,
  hue,
  photo,
  size,
  online,
  mode,
  canEdit,
  subject,
  onSave,
  still,
  seal = false,
  pickRef,
  over = false,
  onSeen,
}: {
  // Told as the photo is opened large.
  onSeen?: () => void;
  name: string;
  hue: number;
  photo: string;
  size: number;
  // The opened photo is drawn over the whole page rather than where the picture sits: for a picture inside a sheet, which
  // would otherwise hold the opened photo within itself.
  over?: boolean;
  // Lets a control outside the photo (setup's "Add a photo" button) open the same choices its camera badge does.
  pickRef?: RefObject<(() => void) | null>;
  online?: boolean;
  mode?: PresenceMode;
  // The picture stays put when it's pressed (the contact info screen), instead of pressing in.
  still?: boolean;
  canEdit: boolean;
  // What the photo belongs to: a person's profile, a group or a channel.
  subject: PhotoSubject;
  // A /media/ path once the new photo is uploaded, or "" to remove it.
  onSave: (src: string) => void;
  // A sealed profile's or an encrypted group's photo (lib/e2e/photo-ref.ts): the bytes are encrypted before they go up, and the
  // change that follows carries their reference sealed.
  seal?: boolean;
}) {
  const { toast, state } = useApp();
  const { t, format, errorText } = useI18n();
  const words = SUBJECT[subject];
  // A moving photo is a Parley Plus thing (the server holds to it too). Asked only where one can be chosen: your own profile.
  const movable = subject === "profile" && canEdit;
  const { status: plusStatus } = usePlus(movable && !!state.plusOn);
  const hasPlus = !!plusStatus?.plus;
  const plusOffered = usePlusOffered();
  const [plusOpen, setPlusOpen] = useState(false);
  // Without Plus, a moving photo is shown for what it is (it needs Plus) and opens Plus where it can be bought here.
  const wantPlus = () => {
    if (plusOffered) setPlusOpen(true);
    else toast(t("media.photo.movingPlus"));
  };
  // The viewer's code is fetched as soon as there is a photo to open and the page is quiet, and at the latest as a finger
  // lands on the picture: a first tap that had to fetch it stood still for a third of a second before the photo moved.
  useEffect(() => whenIdle(loadViewer, photo ? 400 : 3000), [photo]);
  // A tablet has a camera too: Take photo and Choose photo, as on a phone. A computer goes to its files.
  const desktop = useIsComputer();
  const gallery = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const badge = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [viewing, setViewing] = useState(false);
  const seen = useEffectEvent(() => onSeen?.());
  useEffect(() => {
    if (viewing && photo) seen();
  }, [viewing, photo]);
  // No photo: the initials on their colour, opened large all the same (expand-look.tsx).
  const [expanding, setExpanding] = useState(false);
  const face = useRef<HTMLSpanElement>(null);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  // A video picked for a profile, made into a moving photo (MotionMaker): its object URL, freed when the sheet closes.
  const [clip, setClip] = useState<string | null>(null);
  const closeClip = () =>
    setClip((made) => {
      if (made) URL.revokeObjectURL(made);
      return null;
    });
  const motionInput = useRef<HTMLInputElement>(null);
  const reduce = useReduceMotion();
  const viewKey = `photo-of-${name}-${photo}`;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (file.type.startsWith("video/")) {
      if (subject !== "profile") return toast(t("errors.media.choosePhoto"));
      if (!hasPlus) return wantPlus();
      return setClip(URL.createObjectURL(file));
    }
    if (!file.type.startsWith("image/")) return toast(t("errors.media.choosePhoto"));
    if (file.size > MAX_SOURCE_BYTES) return toast(t("errors.media.photoTooLarge", { size: t("common.size.megabytes", { n: format.number(MAX_SOURCE_BYTES / 1024 / 1024) }) }));
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      setPicked({ bmp, url: URL.createObjectURL(file) });
    } catch {
      toast(t("errors.media.photoUnreadableTry"));
    }
  };

  const close = useCallback(() => {
    setPicked((p) => {
      if (p) {
        p.bmp.close();
        URL.revokeObjectURL(p.url);
      }
      return null;
    });
    requestAnimationFrame(() => badge.current?.focus());
  }, []);

  // A file as the photo: a still JPEG or a moving clip. Sealed when the profile is.
  const saveFile = async (file: Blob) => {
    const id = uid();
    const res = await uploadBlob(id, file, seal ? SEALED_UPLOAD : {});
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    // A moving file's path carries its mark here at once, as the server's and the other tabs' do.
    const type = file.type.split(";")[0];
    const moving = (MOTION_MIME as readonly string[]).includes(type);
    const path = photoPath(id, moving);
    await warmPicture(path, moving);
    onSave(path);
    return true;
  };
  const save = async (dataUrl: string) => saveFile(await dataUrlToBlob(dataUrl));

  const openMenu = () => {
    const r = badge.current?.getBoundingClientRect();
    setMenu(r ? { x: r.left - 8, y: r.bottom + 8 } : { x: 0, y: 0 });
  };
  const openRef = useRef(openMenu);
  useEffect(() => {
    openRef.current = openMenu;
  });
  useEffect(() => {
    if (!pickRef) return;
    pickRef.current = () => openRef.current();
    return () => {
      pickRef.current = null;
    };
  }, [pickRef]);

  const items: MenuItem[] = [
    ...(desktop
      ? [{ key: "upload", label: photo ? t("media.photo.uploadNew") : t("media.photo.upload"), icon: ImagePlus, onSelect: () => gallery.current?.click() }]
      : [
          { key: "camera", label: t("media.photo.take"), icon: Camera, onSelect: () => camera.current?.click() },
          { key: "gallery", label: t("media.photo.gallery"), icon: ImagePlus, onSelect: () => gallery.current?.click() },
        ]),
    ...(subject === "profile"
      ? [
          hasPlus
            ? { key: "moving", label: t("media.photo.moving"), icon: Film, onSelect: () => motionInput.current?.click() }
            : { key: "moving", label: t("media.photo.moving"), icon: Film, detail: t("settings.plus.title"), onSelect: wantPlus },
        ]
      : []),
    ...(photo
      ? [
          { key: "view", label: t("media.photo.view"), icon: Eye, onSelect: () => setViewing(true) },
          {
            key: "remove",
            label: t("media.photo.remove"),
            icon: Trash2,
            danger: true,
            divider: true,
            onSelect: () =>
              setConfirm({
                title: t(words.remove),
                body: subject === "profile" ? t("media.photo.removeBodyProfile") : t("media.photo.removeBodyOther"),
                label: t("media.photo.removeAction"),
                danger: true,
                run: () => onSave(""),
              }),
          },
        ]
      : []),
  ];

  // Tapping the picture opens it large, whatever it is: the photo (or moving photo), or the initials on their colour. Changing
  // it is the camera's alone.
  const onAvatar = () => {
    if (photo) return setViewing(true);
    setExpanding(true);
  };

  const opened = (
    <AnimatePresence>
      {viewing && photo && (
        <PhotoViewer key={viewKey} items={[{ key: viewKey, src: photo, w: PHOTO_SIDE, h: PHOTO_SIDE, caption: name, kind: isMotionPath(photo) ? "video" : "image", gif: isMotionPath(photo) }]} onClose={() => setViewing(false)} />
      )}
    </AnimatePresence>
  );
  const expanded = expanding && !photo && (
    <ExpandLook from={face} shape="circle" label={name} onClose={() => setExpanding(false)}>
      {(w) => <Avatar name={name} hue={hue} size={w} />}
    </ExpandLook>
  );

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <button
        type="button"
        onClick={onAvatar}
        onPointerDown={() => void (photo ? loadViewer() : loadExpand())}
        // With no photo the initials are what shows, so the name a screen reader gives starts with them.
        aria-label={photo ? t(words.view) : `${initials(name)}, ${name}`}
        data-photo={viewKey}
        className={cn("block rounded-full disabled:cursor-default [--focus-offset:4px]", !still && "transition-transform duration-200 enabled:active:scale-[0.96]")}
      >
        <motion.span
          ref={face}
          initial={!reduce && size >= 96 ? { transform: "scale(0.88)", opacity: 0 } : false}
          animate={{ transform: "scale(1)", opacity: 1 }}
          transition={spring}
          className="block"
        >
          <Avatar name={name} hue={hue} photo={photo} size={size} online={online} mode={mode} />
        </motion.span>
      </button>
      {canEdit && (
        <>
          <button
            ref={badge}
            type="button"
            onClick={openMenu}
            aria-label={t(words.change)}
            title={t(words.change)}
            className="metal hit-area absolute -end-1.5 -bottom-1.5 grid size-9 place-items-center rounded-full ring-4 ring-background transition-transform duration-fast metal-hover active:scale-[0.92]"
          >
            <Camera size={16} strokeWidth={2} />
          </button>
          <input
            ref={gallery}
            type="file"
            accept="image/*"
            className="hidden"
            data-photo-input="gallery"
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <input
            ref={camera}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {subject === "profile" && (
            <input
              ref={motionInput}
              type="file"
              accept="video/*"
              className="hidden"
              data-motion-input
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          )}
          <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} title={t(words.title)} />
          <PhotoCropper picked={picked} title={t(words.title)} aspect={1} onCancel={close} onSave={save} onDone={close} />
          {subject === "profile" && clip && <MotionMaker url={clip} onClose={closeClip} onUse={saveFile} />}
          {movable && plusOffered && <PlusSheet open={plusOpen} onClose={() => setPlusOpen(false)} />}
          <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
        </>
      )}
      {over && typeof document !== "undefined" ? createPortal(opened, document.body) : opened}
      {expanded}
    </div>
  );
}

// ----- The editable banner: the wide picture behind a profile, framed at three to one -----

// `seal`: the banner of a sealed profile (lib/e2e/profile.ts), uploaded encrypted, as the photo is. `extra`: more choices for the
// banner's menu, after its own (a group's colour, for one).
// `pickRef` lets a control outside the banner (a group's colour sheet) open the photo picker, which leads to the same crop screen.
// A surface of another shape (a community's cover) gives its own `className` in place of the banner's proportions, its own
// `background` for the colour with no picture, and `children` drawn over the picture (they let taps through to it).
export function EditableBanner({
  name,
  hue,
  banner,
  onSave,
  seal = false,
  extra = [],
  pickRef,
  className,
  background = bannerTone,
  backdrop = false,
  children,
}: {
  // Behind a profile's top (settings-hero.tsx): it fades into the page at its foot, and its camera sits under the ⋯ key.
  backdrop?: boolean;
  name: string;
  hue: number;
  banner: string;
  onSave: (src: string) => void;
  seal?: boolean;
  extra?: MenuItem[];
  pickRef?: RefObject<(() => void) | null>;
  className?: string;
  background?: (hue: number) => string;
  children?: ReactNode;
}) {
  const { toast } = useApp();
  useEffect(() => whenIdle(loadViewer, 3000), []);
  const { t, format, errorText } = useI18n();
  // A tablet has a camera too: Take photo and Choose photo, as on a phone. A computer goes to its files.
  const desktop = useIsComputer();
  const gallery = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!pickRef) return;
    pickRef.current = () => gallery.current?.click();
    return () => {
      pickRef.current = null;
    };
  }, [pickRef]);
  const camera = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cameraMark = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  // No picture: its colour opened large all the same (expand-look.tsx).
  const [expanding, setExpanding] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [viewing, setViewing] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast(t("errors.media.choosePhoto"));
    if (file.size > MAX_SOURCE_BYTES) return toast(t("errors.media.photoTooLarge", { size: t("common.size.megabytes", { n: format.number(MAX_SOURCE_BYTES / 1024 / 1024) }) }));
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      setPicked({ bmp, url: URL.createObjectURL(file) });
    } catch {
      toast(t("errors.media.photoUnreadableTry"));
    }
  };

  const close = useCallback(() => {
    setPicked((p) => {
      if (p) {
        p.bmp.close();
        URL.revokeObjectURL(p.url);
      }
      return null;
    });
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);

  const save = async (dataUrl: string) => {
    const id = uid();
    const res = await uploadBlob(id, await dataUrlToBlob(dataUrl), seal ? SEALED_UPLOAD : {});
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    await warmPicture(`/media/${id}`, false);
    onSave(`/media/${id}`);
    return true;
  };

  const items: MenuItem[] = [
    ...(desktop
      ? [{ key: "upload", label: banner ? t("media.banner.uploadNew") : t("media.banner.upload"), icon: ImagePlus, onSelect: () => gallery.current?.click() }]
      : [
          { key: "camera", label: t("media.photo.take"), icon: Camera, onSelect: () => camera.current?.click() },
          { key: "gallery", label: t("media.photo.gallery"), icon: ImagePlus, onSelect: () => gallery.current?.click() },
        ]),
    ...(banner
      ? [
          { key: "view", label: t("media.banner.view"), icon: Eye, onSelect: () => setViewing(true) },
          {
            key: "remove",
            label: t("media.banner.remove"),
            icon: Trash2,
            danger: true,
            divider: true,
            onSelect: () => setConfirm({ title: t("media.banner.remove"), body: t("media.banner.removeBody"), label: t("media.banner.removeAction"), danger: true, run: () => onSave("") }),
          },
        ]
      : []),
    ...extra,
  ];

  // The camera changes it: with no banner, a computer goes straight to the file picker, unless there are more choices (a
  // group's colour) to reach; otherwise the banner's menu opens, from the camera.
  const onCamera = () => {
    if (desktop && !banner && extra.length === 0) return gallery.current?.click();
    const r = (cameraMark.current ?? trigger.current)?.getBoundingClientRect();
    setMenu(r ? { x: r.left + r.width / 2, y: r.bottom + 6 } : { x: 0, y: 0 });
  };
  // Anywhere else on it opens it large: the picture, or with none its colour.
  const onBanner = () => {
    if (banner) {
      void loadViewer();
      return setViewing(true);
    }
    setExpanding(true);
  };

  return (
    <div className={cn("relative w-full overflow-hidden", className ?? "rounded-[22px]")} style={className ? undefined : { aspectRatio: `${BANNER_ASPECT}` }}>
      <button
        ref={trigger}
        type="button"
        onClick={onBanner}
        aria-label={t("info.bannerView", { name })}
        data-banner-trigger
        className={cn("absolute inset-0 block size-full", backdrop && "[mask-image:linear-gradient(to_bottom,#000_40%,transparent)]")}
        style={banner ? undefined : { background: background(hue) }}
      >
        {banner && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revealWhenLoaded} src={banner} alt="" decoding="async" className="size-full object-cover" onError={retrySealedImage} />
        )}
      </button>
      {children}
      <button
        ref={cameraMark}
        type="button"
        onClick={onCamera}
        aria-label={banner ? t("media.banner.change") : t("media.banner.add")}
        title={banner ? t("media.banner.change") : t("media.banner.add")}
        data-banner-camera
        className={cn("hit-area absolute grid place-items-center rounded-full transition-transform duration-fast active:scale-[0.92]", backdrop ? "glass end-4 top-[calc(env(safe-area-inset-top)+66px)] size-11 text-foreground" : "metal metal-hover end-3 bottom-3 size-9")}
      >
        <Camera size={16} strokeWidth={2} aria-hidden />
      </button>
      <input ref={gallery} type="file" accept="image/*" className="hidden" data-banner-input="gallery" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={camera} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} title={t("media.banner.title")} />
      <PhotoCropper picked={picked} title={t("media.banner.title")} aspect={BANNER_ASPECT} onCancel={close} onSave={save} onDone={close} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      {expanding && !banner && (
        <ExpandLook from={trigger} shape="banner" label={name} onClose={() => setExpanding(false)}>
          {() => <div className="size-full" style={{ background: background(hue) }} />}
        </ExpandLook>
      )}
      <AnimatePresence>
        {viewing && banner && <PhotoViewer key={`banner-of-${name}-${banner}`} items={[{ key: `banner-of-${name}-${banner}`, src: banner, w: BANNER_WIDTH, h: BANNER_WIDTH / BANNER_ASPECT, caption: name }]} onClose={() => setViewing(false)} />}
      </AnimatePresence>
    </div>
  );
}

// The colour a banner shows before there is a picture: the person's own hue, pale in light mode and deep in dark mode.
// The colour a banner without a picture shows (banner-tone.ts), here for the screens that took it from here.
export { bannerTone };

// ----- Cropping: move and scale the picture inside a frame -----

// The frame is a circle for a photo, and a wide rectangle for a banner. Offsets are in frame units (x in frame
// widths, y in frame heights), so they survive the stage changing size.
interface View {
  zoom: number;
  x: number;
  y: number;
}

// How far the picture reaches at zoom 1, in frame widths (rx) and frame heights (ry). It always covers the frame,
// so no edge of the picture shows inside it.
function coverOf(w: number, h: number, aspect: number): { k: number; rx: number; ry: number } {
  const k = Math.max(1 / w, 1 / (aspect * h)); // frame widths per source pixel that cover the frame
  return { k, rx: w * k, ry: h * k * aspect };
}

// The frame's size on the stage, in pixels. A circle sits in the stage's shorter side; a banner spans most of it.
function frameOf(sw: number, sh: number, aspect: number): { fw: number; fh: number } {
  if (aspect === 1) {
    const d = Math.min(sw, sh) * CIRCLE;
    return { fw: d, fh: d };
  }
  const fw = Math.min(sw * BANNER_SHARE, sh * BANNER_SHARE * aspect);
  return { fw, fh: fw / aspect };
}

function clampView(v: View, rx: number, ry: number): View {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, v.zoom));
  const mx = (rx * zoom - 1) / 2;
  const my = (ry * zoom - 1) / 2;
  return { zoom, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
}

// Zooms while keeping the point at p (relative to the stage centre, in frame units) still.
function zoomAt(v: View, zoom: number, px: number, py: number, rx: number, ry: number): View {
  const next = Math.min(MAX_ZOOM, Math.max(1, zoom));
  const k = next / v.zoom;
  return clampView({ zoom: next, x: px - (px - v.x) * k, y: py - (py - v.y) * k }, rx, ry);
}

// A point on the stage, as frame units from its centre.
function unitsIn(el: HTMLElement, clientX: number, clientY: number, aspect: number): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  const { fw, fh } = frameOf(r.width, r.height, aspect);
  return { x: (clientX - r.left - r.width / 2) / fw, y: (clientY - r.top - r.height / 2) / fh };
}

function jpegBytes(dataUrl: string) {
  return Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);
}

// The frame's part of the picture as a JPEG: square for a photo (PHOTO_SIDE at most), three to one for a banner
// (BANNER_WIDTH wide at most).
function renderCrop(bmp: ImageBitmap, v: View, aspect: number, output?: CropOutput): string {
  const w = bmp.width;
  const h = bmp.height;
  const kz = coverOf(w, h, aspect).k * v.zoom; // frame widths per source pixel, at this zoom
  const regionW = 1 / kz; // source pixels across the frame
  const regionH = 1 / (aspect * kz); // source pixels down the frame
  const sx = Math.min(w - regionW, Math.max(0, w / 2 - v.x * regionW - regionW / 2));
  const sy = Math.min(h - regionH, Math.max(0, h / 2 - v.y * regionH - regionH / 2));
  // The longer side is capped: the width for a wide frame, the height for a tall one.
  const cap = output?.side ?? (aspect > 1 ? BANNER_WIDTH : PHOTO_SIDE);
  const outW = Math.max(1, Math.round(aspect >= 1 ? Math.min(cap, regionW) : Math.min(cap * aspect, regionW)));
  const outH = Math.max(1, Math.round(outW / aspect));
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  // A transparent PNG would turn black as a JPEG; white reads better behind any cut-out.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, sx, sy, regionW, regionH, 0, 0, outW, outH);
  for (const q of [0.88, 0.78, 0.66, 0.52]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if (jpegBytes(url) <= (output?.maxBytes ?? MAX_JPEG_BYTES)) return url;
  }
  throw new Error("too large");
}

export function PhotoCropper({
  picked,
  title,
  aspect,
  output,
  onCancel,
  onSave,
  onDone,
}: {
  picked: Picked | null;
  title: string;
  // Width over height of the frame: 1 for a round photo, BANNER_ASPECT for a banner, the screen's own for a background.
  aspect: number;
  output?: CropOutput;
  onCancel: () => void;
  onSave: (dataUrl: string) => Promise<boolean>;
  onDone: () => void;
}) {
  const mounted = useMounted();
  const desktop = useIsDesktop();
  // Making an account crops a picture before there is an app to say anything (signup-look.tsx).
  const app = useAppMaybe();
  const toast = (text: string) => app?.toast(text);
  const { t, locale, dir } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  // The stage is square on desktop and fills the screen between the bars on a phone.
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [seen, setSeen] = useState<Picked | null>(null);

  // A new picture starts centred and unzoomed.
  if (picked !== seen) {
    setSeen(picked);
    setView({ zoom: 1, x: 0, y: 0 });
    setBusy(false);
  }

  const w = picked?.bmp.width ?? 1;
  const h = picked?.bmp.height ?? 1;
  const { rx, ry } = coverOf(w, h, aspect);
  const frame = frameOf(stageSize.w, stageSize.h, aspect);

  useEffect(() => {
    const el = stage.current;
    if (!picked || !el) return;
    const measure = () => setStageSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // Wheel zoom needs a non-passive listener so the page doesn't scroll instead.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = unitsIn(el, e.clientX, e.clientY, aspect);
      setView((v) => zoomAt(v, v.zoom * Math.exp(-e.deltaY * 0.0015), p.x, p.y, rx, ry));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    const focus = window.setTimeout(() => el.focus(), 60);
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(focus);
    };
  }, [picked, rx, ry, aspect]);

  // Escape cancels (not while saving), and Tab stays inside the cropper.
  const panel = useRef<HTMLDivElement>(null);
  useLayer(!!picked, () => {
    if (!busy) onCancel();
  }, panel);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const map = pointers.current;
    const prev = map.get(e.pointerId);
    if (!prev) return;
    const el = e.currentTarget;
    const { fw, fh } = frameOf(el.clientWidth, el.clientHeight, aspect);
    const now = { x: e.clientX, y: e.clientY };
    if (map.size === 1) {
      setView((v) => clampView({ ...v, x: v.x + (now.x - prev.x) / fw, y: v.y + (now.y - prev.y) / fh }, rx, ry));
    } else if (map.size === 2) {
      // Pinch: the gap between two fingers sets the zoom, around the point between them.
      const other = [...map.entries()].find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        const before = Math.hypot(prev.x - other.x, prev.y - other.y);
        const after = Math.hypot(now.x - other.x, now.y - other.y);
        if (before > 1) {
          const mid = unitsIn(el, (now.x + other.x) / 2, (now.y + other.y) / 2, aspect);
          setView((v) => zoomAt(v, v.zoom * (after / before), mid.x, mid.y, rx, ry));
        }
      }
    }
    map.set(e.pointerId, now);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setDragging(false);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.08 : 0.02;
    // The keys move the picture the way a drag would.
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      setView((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }, rx, ry));
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setView((v) => zoomAt(v, v.zoom + 0.15, 0, 0, rx, ry));
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      setView((v) => zoomAt(v, v.zoom - 0.15, 0, 0, rx, ry));
    } else if (e.key === "0") {
      e.preventDefault();
      setView({ zoom: 1, x: 0, y: 0 });
    }
  };

  const save = async () => {
    if (!picked || busy) return;
    setBusy(true);
    let dataUrl: string;
    try {
      dataUrl = renderCrop(picked.bmp, view, aspect, output);
    } catch {
      setBusy(false);
      return toast(t("errors.media.photoNotSaved"));
    }
    const ok = await onSave(dataUrl);
    if (ok) onDone();
    else setBusy(false);
  };

  if (!mounted) return null;
  // The picture's size on the stage: its cover size at this zoom, in frame units times the frame's pixels.
  const k = coverOf(w, h, aspect).k * view.zoom;
  const fill = ((view.zoom - 1) / (MAX_ZOOM - 1)) * 100;
  const circle = aspect === 1;

  return createPortal(
    <AnimatePresence>
      {picked && (
        <div className="fixed inset-0 z-[80] flex items-stretch justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            onClick={() => !busy && onCancel()}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            aria-label={t("media.photo.cropLabel", { title })}
            className="app-canvas relative flex h-dvh w-full flex-col pt-[env(safe-area-inset-top)] outline-none pb-[max(16px,env(safe-area-inset-bottom))] md:glass-strong md:h-auto md:max-w-[440px] md:rounded-[30px] md:bg-none md:p-5"
            initial={desktop ? { opacity: 0, scale: 0.96, y: 8 } : { transform: "translateY(100%)" }}
            animate={desktop ? { opacity: 1, scale: 1, y: 0 } : { transform: "translateY(0%)" }}
            exit={desktop ? { opacity: 0, scale: 0.97 } : { transform: "translateY(100%)", transition: settleSpring }}
            transition={desktop ? spring : sheetSpring}
          >
            <header className="flex items-center gap-2 px-3 py-2.5 md:px-0 md:pt-0 md:pb-4">
              <IconButton label={t("common.cancel")} icon={X} tone="ghost" onClick={onCancel} disabled={busy} />
              <div className="min-w-0 flex-1 text-center md:text-start">
                <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
              </div>
              <span className="size-10 md:hidden" />
            </header>

            <div
              ref={stage}
              tabIndex={0}
              role="application"
              aria-label={t("media.photo.stage")}
              aria-roledescription={t("media.photo.stageRole")}
              data-crop-stage
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown}
              onDoubleClick={() => setView((v) => (v.zoom > 1.01 ? { zoom: 1, x: 0, y: 0 } : zoomAt(v, 2, 0, 0, rx, ry)))}
              className={cn(
                "relative min-h-0 w-full flex-1 touch-none overflow-hidden bg-black outline-none select-none md:aspect-square md:flex-none md:rounded-[22px]",
                dragging ? "cursor-grabbing" : "cursor-grab",
              )}
            >
              {stageSize.w > 0 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={picked.url}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
                  style={{
                    width: w * k * frame.fw,
                    height: h * k * frame.fw,
                    transform: `translate(calc(-50% + ${view.x * frame.fw}px), calc(-50% + ${view.y * frame.fh}px))`,
                  }}
                />
              )}
              {/* Everything outside the frame is dimmed. A circle's edge is a thin band of brushed metal; a banner's, a fine white line. */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-shadow duration-300"
                style={{
                  width: frame.fw,
                  height: frame.fh,
                  borderRadius: circle ? "9999px" : `${BANNER_RADIUS}px`,
                  boxShadow: `0 0 0 9999px rgb(0 0 0 / ${dragging ? 0.42 : 0.6})`,
                }}
              />
              <span
                aria-hidden
                className={cn("pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2", !circle && "border-[1.5px] border-white/90")}
                style={{
                  width: frame.fw,
                  height: frame.fh,
                  borderRadius: circle ? "9999px" : `${BANNER_RADIUS}px`,
                  ...(circle
                    ? {
                        background: "conic-gradient(from 200deg, #ffffff, #8c8c93, #f7f7f9, #55555c, #e9e9ee, #7b7b83, #ffffff)",
                        WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))",
                        mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))",
                      }
                    : {}),
                }}
              />
            </div>

            <div className="flex shrink-0 items-center gap-3 px-5 pt-5 md:px-1">
              <button
                type="button"
                aria-label={t("media.photo.zoomOut")}
                onClick={() => setView((v) => zoomAt(v, v.zoom - 0.25, 0, 0, rx, ry))}
                disabled={view.zoom <= 1}
                className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground disabled:opacity-35"
              >
                <ZoomOut size={18} strokeWidth={1.8} />
              </button>
              <RangeWithPreview
                wrap="flex-1"
                preview={new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(view.zoom)}
                min={1}
                max={MAX_ZOOM}
                step={0.01}
                value={view.zoom}
                aria-label={t("media.photo.zoom")}
                aria-valuetext={new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(view.zoom)}
                onChange={(e) => setView((v) => zoomAt(v, Number(e.target.value), 0, 0, rx, ry))}
                className={cn(
                  "h-1.5 w-full min-w-0 cursor-pointer appearance-none rounded-full",
                  "[&::-webkit-slider-thumb]:size-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[linear-gradient(180deg,var(--metal-top),var(--metal-mid)_55%,var(--metal-bottom))] [&::-webkit-slider-thumb]:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_4px_10px_-3px_rgb(0_0_0/0.5)]",
                  "[&::-moz-range-thumb]:size-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[linear-gradient(180deg,var(--metal-top),var(--metal-mid)_55%,var(--metal-bottom))]",
                  " [--focus-offset:4px]",
                )}
                style={{ background: `linear-gradient(${dir === "rtl" ? "270deg" : "90deg"}, var(--foreground) ${fill}%, color-mix(in oklab, var(--foreground) 16%, transparent) ${fill}%)` }}
              />
              <button
                type="button"
                aria-label={t("media.photo.zoomIn")}
                onClick={() => setView((v) => zoomAt(v, v.zoom + 0.25, 0, 0, rx, ry))}
                disabled={view.zoom >= MAX_ZOOM}
                className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground disabled:opacity-35"
              >
                <ZoomIn size={18} strokeWidth={1.8} />
              </button>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-2.5 px-5 pt-5 md:px-0 md:pt-6">
              <Button variant="glass" onClick={onCancel} disabled={busy}>
                {t("common.cancel")}
              </Button>
              <Button onClick={() => void save()} disabled={busy || stageSize.w === 0}>
                {busy ? t("media.photo.saving") : t("media.photo.save")}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// Someone else's banner, where it can't be changed: tap it to see it whole. Without one, the plain band in their colour.
export function ViewableBanner({ name, banner, hue, className }: { name: string; banner?: string; hue: number; className?: string }) {
  const { t } = useI18n();
  const [viewing, setViewing] = useState(false);
  useEffect(() => (banner ? whenIdle(loadViewer, 400) : undefined), [banner]);
  const key = `banner-of-${name}-${banner}`;
  return (
    <div className={cn("relative aspect-[3/1] w-full overflow-hidden", className)} style={banner ? undefined : { background: bannerTone(hue) }}>
      {banner && (
        <button type="button" data-photo={key} onPointerDown={() => void loadViewer()} onClick={() => setViewing(true)} aria-label={t("info.bannerView", { name })} className="focus-inset block size-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={revealWhenLoaded} src={banner} alt="" className="size-full object-cover" draggable={false} onError={retrySealedImage} />
        </button>
      )}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {viewing && banner && <PhotoViewer key={key} items={[{ key, src: banner, w: BANNER_WIDTH, h: BANNER_WIDTH / BANNER_ASPECT, caption: name }]} onClose={() => setViewing(false)} canSave={false} />}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
