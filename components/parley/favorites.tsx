"use client";

import { AnimatePresence, Reorder, useDragControls } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { GripVertical, Heart, Minus, Plus, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { MAX_FAVORITES, canFavorite, chatOfFavorite, isFavorite, withFavorite } from "@/lib/favorites";
import { isRequest } from "@/lib/requests";
import type { Chat, Id } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Empty, Sheet, spring, useIsComputer } from "./ui";

// Edit favourites, where the list is put in order, added to and trimmed. It loads when the chat list first needs it; adding a
// chat from its menu or its info screen is favorite-toggle.ts. The rules are in lib/favorites.ts.

// One favourite as the list shows it: its chat when there is one, else the person (a favourite from Calls).
interface Entry {
  id: Id;
  name: string;
  hue: number;
  photo: string;
  kind: "person" | "group";
}

export function EditFavoritesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.favorites.edit")}>
      {/* Mounted as the sheet opens, so it starts from the list as it stands. */}
      <FavoritesEditor />
    </Sheet>
  );
}

function FavoritesEditor() {
  const { state, act } = useApp();
  const { t } = useI18n();
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  // The search takes the cursor by itself only where there are keys to type on. On a touch screen that brought the phone's
  // keyboard up over the list the moment Add was pressed, before anything was asked for: there, the list simply opens and
  // a tap in the search brings the keys.
  const keys = useIsComputer();
  const list = useRef<HTMLUListElement>(null);
  // The order while it is being dragged; the saved list otherwise.
  const [order, setOrder] = useState<Id[]>(state.favorites);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (dragging) return;
    // Follows the saved list (a change on another device, or here) while nothing is being dragged.
    const id = window.setTimeout(() => setOrder(state.favorites), 0);
    return () => window.clearTimeout(id);
  }, [state.favorites, dragging]);

  const entries = useMemo(() => {
    const out: Entry[] = [];
    for (const id of order) {
      const chat = chatOfFavorite(state, id);
      const user = state.users[id];
      if (chat) out.push({ id, name: chat.name, hue: chat.hue, photo: chat.photo, kind: chat.kind === "direct" ? "person" : "group" });
      else if (user && !user.isMe) out.push({ id, name: user.name, hue: user.hue, photo: user.photo, kind: "person" });
    }
    return out;
  }, [order, state]);

  const save = (ids: Id[]) => act({ type: "favorites", ids });
  const move = (id: Id, step: number) => {
    const at = order.indexOf(id);
    const to = at + step;
    if (at < 0 || to < 0 || to >= order.length) return;
    const next = [...order];
    next.splice(at, 1);
    next.splice(to, 0, id);
    setOrder(next);
    save(next);
  };
  const remove = (id: Id) => save(order.filter((x) => x !== id));

  // What can be added: chats you're in that aren't favourites yet, newest first, filtered by the search.
  const q = query.trim().toLowerCase();
  const candidates = state.chats
    .filter((c) => canFavorite(state, c) && !c.archived && !isRequest(c) && !isFavorite(state, c))
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .sort((a, b) => b.lastAt - a.lastAt)
    .slice(0, 60);
  const add = (chat: Chat) => {
    const next = withFavorite({ me: state.me, favorites: order }, chat, true);
    setOrder(next);
    save(next);
  };

  return (
    <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
      {entries.length > 0 ? (
        <Reorder.Group
          ref={list}
          axis="y"
          values={order}
          onReorder={setOrder}
          as="ul"
          role="list"
          aria-label={t("chats.favorites.title")}
          className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]"
        >
          {entries.map((e, i) => (
            <FavoriteRow
              key={e.id}
              entry={e}
              first={i === 0}
              last={i === entries.length - 1}
              within={list}
              onMove={(step) => move(e.id, step)}
              onRemove={() => remove(e.id)}
              onDragStart={() => setDragging(true)}
              onDragEnd={() => {
                setDragging(false);
                save(order);
              }}
            />
          ))}
        </Reorder.Group>
      ) : (
        // Empty: the heart and one line, nothing to read through. The button under it says what to do.
        <Empty compact icon={Heart} art="favourites" className="py-6" title={t("chats.favorites.none")} text={t("chats.favorites.noneText")} />
      )}

      <AnimatePresence initial={false} mode="popLayout">
        {adding ? (
          <motion.section key="add" initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(0px)" }} transition={spring} aria-label={t("chats.favorites.addTitle")} className="flex flex-col gap-2.5">
            <label data-search-field className="search-field flex h-11 items-center gap-2.5 rounded-full px-4">
              <Search size={16} className="shrink-0 text-muted-foreground" aria-hidden />
              <input autoFocus={keys} autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("chats.favorites.search")} aria-label={t("chats.favorites.search")} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
            </label>
            <ul role="list" className="glass no-scrollbar max-h-[42vh] divide-y divide-foreground/[0.07] overflow-y-auto overscroll-contain rounded-[22px]">
              {candidates.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => add(c)} className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
                    <Avatar name={c.name} hue={c.hue} photo={c.photo} size={40} />
                    <span dir="auto" className="min-w-0 flex-1 truncate text-start text-[15.5px] font-medium">{c.name}</span>
                    <span className="metal grid size-8 shrink-0 place-items-center rounded-full" aria-hidden>
                      <Plus size={16} strokeWidth={2.2} />
                    </span>
                    <span className="sr-only">{t("chats.favorites.addOne", { name: c.name })}</span>
                  </button>
                </li>
              ))}
              {candidates.length === 0 && <li className="px-4 py-6 text-center text-[13.5px] text-muted-foreground">{t("chats.favorites.noMatch")}</li>}
            </ul>
            <Button variant="glass" onClick={() => setAdding(false)}>{t("common.done")}</Button>
          </motion.section>
        ) : (
          <motion.div key="actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring}>
            <Button className="w-full" onClick={() => setAdding(true)} disabled={state.favorites.length >= MAX_FAVORITES}>
              <Plus size={17} strokeWidth={2.1} aria-hidden /> {t("chats.favorites.addMore")}
            </Button>
            <p className="mt-2 text-center text-[12px] text-muted-foreground tabular-nums">{t("chats.favorites.count", { shown: entries.length, max: MAX_FAVORITES })}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// One favourite in Edit favourites: drag it by its handle (or press ↑ and ↓ on the handle) to move it, and − to take it out.
// A dragged row stays inside the list (`within`), giving only a little at its top and foot: free, it could be pulled right out
// of the card, where the card's edge cut it off and it vanished.
function FavoriteRow({ entry, first, last, within, onMove, onRemove, onDragStart, onDragEnd }: { entry: Entry; first: boolean; last: boolean; within: RefObject<HTMLUListElement | null>; onMove: (step: number) => void; onRemove: () => void; onDragStart: () => void; onDragEnd: () => void }) {
  const { t } = useI18n();
  const controls = useDragControls();
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp" && !first) {
      e.preventDefault();
      onMove(-1);
    } else if (e.key === "ArrowDown" && !last) {
      e.preventDefault();
      onMove(1);
    }
  };
  return (
    <Reorder.Item
      value={entry.id}
      dragListener={false}
      dragControls={controls}
      dragConstraints={within}
      dragElastic={0.06}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      data-favorite={entry.id}
      className="relative flex min-h-[60px] items-center gap-3 bg-[color-mix(in_oklab,var(--card)_96%,transparent)] py-2 ps-1.5 pe-3"
      whileDrag={{ scale: 1.02, boxShadow: "0 18px 40px -18px rgb(0 0 0 / 0.45)", zIndex: 2 }}
      transition={spring}
    >
      <button
        type="button"
        aria-label={t("chats.favorites.move", { name: entry.name })}
        aria-keyshortcuts="ArrowUp ArrowDown"
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={onKey}
        className="hit-area relative grid size-10 shrink-0 cursor-grab touch-none place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] active:cursor-grabbing"
      >
        <GripVertical size={18} aria-hidden />
      </button>
      <Avatar name={entry.name} hue={entry.hue} photo={entry.photo} size={40} />
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate text-start text-[15.5px] font-medium">{entry.name}</span>
        <span className="block text-[12.5px] text-muted-foreground">{entry.kind === "group" ? t("chats.favorites.group") : t("chats.favorites.person")}</span>
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={t("chats.favorites.removeOne", { name: entry.name })}
        className={cn("hit-area relative grid size-8 shrink-0 place-items-center rounded-full bg-(--danger)/10 text-(--danger) transition-colors hover:bg-(--danger)/15")}
      >
        <Minus size={16} strokeWidth={2.4} aria-hidden />
      </button>
    </Reorder.Item>
  );
}
