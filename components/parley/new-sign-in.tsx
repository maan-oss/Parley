"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ShieldAlert, X } from "lucide-react";
import { recentSignIns } from "@/app/actions";
import { useI18n } from "./i18n";
import { useAppRouter } from "./app-nav";
import { IconButton } from "./ui";

// A device that signed in to this account after this browser did (recentSignIns): said once, at the top of the chats, until
// it's looked at or closed. Asked again when the list is shown and every two minutes while it is.
const SEEN_SIGN_INS = "parley-seen-sign-ins";
export function NewSignInCard() {
  const { t, format } = useI18n();
  const router = useAppRouter();
  const [list, setList] = useState<{ id: string; device: string; at: number }[]>([]);
  const [seen, setSeen] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SEEN_SIGN_INS) ?? "[]") as string[];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    let live = true;
    const ask = () => void recentSignIns().then((l) => { if (live) setList(l); }, () => {});
    ask();
    const timer = window.setInterval(ask, 120_000);
    return () => {
      live = false;
      window.clearInterval(timer);
    };
  }, []);
  const look = (id: string) => {
    const next = [...seen, id].slice(-30);
    setSeen(next);
    try {
      localStorage.setItem(SEEN_SIGN_INS, JSON.stringify(next));
    } catch {}
  };
  const s = list.find((x) => !seen.includes(x.id));
  return (
    <AnimatePresence initial={false}>
      {s && (
        <motion.div key={s.id} data-new-sign-in initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }} className="overflow-hidden">
          <div role="status" className="mx-4 mb-3 flex items-center gap-3 rounded-[20px] bg-card py-3 ps-3.5 pe-1.5 ring-1 ring-foreground/[0.08] md:mx-3">
            <span className="grid size-[38px] shrink-0 place-items-center rounded-full bg-foreground/[0.07]">
              <ShieldAlert size={19} strokeWidth={1.9} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] leading-snug font-semibold">{t("chats.signIn.title", { device: s.device })}</span>
              <span className="mt-0.5 block text-[13px] text-muted-foreground" suppressHydrationWarning>
                {t("chats.signIn.body", { time: format.listTime(s.at) })}
              </span>
              <button
                type="button"
                onClick={() => {
                  look(s.id);
                  router.push("/settings/devices");
                }}
                className="mt-1.5 text-[14px] font-semibold"
              >
                {t("chats.signIn.review")}
              </button>
            </span>
            <IconButton label={t("common.close")} icon={X} size="sm" tone="ghost" onClick={() => look(s.id)} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

