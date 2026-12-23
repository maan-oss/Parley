"use client";

import { useEffect, useState } from "react";
import { PLAN_LINK_RE } from "@/lib/plan-rules";
import type { Message } from "@/lib/types";
import type { Translate } from "@/lib/i18n";

// A plan by its name in the chat list, where its message is a bare link: read and opened once with the key in the link, and
// kept in memory for the page's life. What reads a plan loads only when a row has one.

const names = new Map<string, Promise<string | null>>();

export function keepPlanName(id: string, title: string): void {
  names.set(id, Promise.resolve(title));
}

function nameOf(id: string, key: string): Promise<string | null> {
  let name = names.get(id);
  if (!name) {
    name = Promise.all([import("./plan-api"), import("@/lib/plans")]).then(async ([api, plans]) => {
      const got = await api.readPlanWire(id, null);
      if (typeof got === "string") return null;
      return (await plans.openPlan(key, got.wire.body))?.title ?? null;
    });
    // Not reached this time: asked again the next time a row shows it.
    name = name.catch(() => null).then((n) => {
      if (n === null) names.delete(id);
      return n;
    });
    names.set(id, name);
  }
  return name;
}

function linkIn(m: Message | undefined): RegExpExecArray | null {
  if (m?.kind !== "text" || !m.body.includes("/plan/") || typeof window === "undefined") return null;
  const found = PLAN_LINK_RE.exec(m.body);
  return found && (found[1] === window.location.host || found[1] === "parleymessenger.com") ? found : null;
}

// The preview's words with the plan's name where its link was ("Plans" until it has been read, or when it can't be).
export function usePlanWords(m: Message | undefined, text: string, t: Translate): string {
  const found = linkIn(m);
  const id = found?.[2];
  const key = found?.[3];
  const [read, setRead] = useState<{ id: string; name: string | null } | null>(null);
  useEffect(() => {
    if (!id || !key) return;
    let alive = true;
    void nameOf(id, key).then((name) => alive && setRead({ id, name }));
    return () => {
      alive = false;
    };
  }, [id, key]);
  return found ? text.replace(found[0], () => (read?.id === id && read?.name) || t("chats.front.plans")) : text;
}
