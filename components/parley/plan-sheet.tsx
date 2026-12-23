"use client";

import { MorphText, SwapMark } from "./morph-text";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, Copy, ExternalLink, MessageCircle, Share2 } from "lucide-react";
import { newPlanKey, planLink, type PlanBody } from "@/lib/plans";
import { openDirect } from "@/app/actions";
import type { Id } from "@/lib/types";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Button, Sheet, spring } from "./ui";
import { ForwardSheet } from "./pickers";
import { copyText, useCanShare } from "./call-link-store";
import { PlanForm } from "./plan-form";
import { PlanCover, coverTint, dayWords, hoursWords, planFontClass, usePlanPhoto } from "./plan-parts";
import { changePlan, makePlan, placeShots, sendAnswer } from "./plan-api";
import { PlanOverlay } from "./plan-view";
import { keepPlanName } from "./plan-name";

// New plan, from New chat: the form, then the plan's link to pass on. The link goes wherever people are (any app, any
// browser), into a Parley chat, or is opened here. A copy goes into the chat with yourself, so it can be found again.

interface Made {
  id: string;
  key: string;
  link: string;
  plan: PlanBody;
}

export function PlanSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const app = useApp();
  const [made, setMade] = useState<Made | null>(null);
  const [picking, setPicking] = useState(false);
  const [viewing, setViewing] = useState<{ id: string; key: string } | null>(null);
  const close = () => {
    onClose();
    // Cleared once the sheet has gone, so it doesn't change under the finger as it slides away.
    window.setTimeout(() => setMade(null), 400);
  };
  return (
    <>
      <Sheet open={open && !picking} onClose={close} title={made ? t("chats.plan.ready") : t("chats.menu.newPlan")} className="invite-sheet">
        <AnimatePresence initial={false} mode="popLayout">
          {made ? (
            <motion.div key="made" initial={{ opacity: 0, transform: "translateY(14px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring}>
              <PlanMade
                made={made}
                onSendInChat={() => setPicking(true)}
                onOpen={() => {
                  setViewing({ id: made.id, key: made.key });
                  close();
                }}
              />
            </motion.div>
          ) : (
            <motion.div key="form" exit={{ opacity: 0, transition: { duration: 0.14 } }}>
              <PlanForm
                host={{ name: app.state.me.name, hue: app.state.me.hue, photo: app.state.me.photo || null }}
                // Its host's photo goes on the plan for everyone with the link only when they show it to everyone already.
                hostFace={app.state.settings.photoVisibility === "everyone" && app.state.me.photo ? app.state.me.photo : null}
                submitLabel={t("chats.plan.create")}
                onSubmit={async (made0, shots) => {
                let plan = made0;
                const key = newPlanKey();
                const res = await makePlan(key, plan);
                if (!res.ok) return false;
                // Its pictures go once the plan is there (a photo belongs to a plan), and the plan then names them.
                if (shots.background || shots.host || shots.links || shots.map) {
                  const named = await placeShots(res.value.id, key, plan, shots);
                  if (named && named !== plan && (await changePlan(res.value.id, key, named)).ok) plan = named;
                }
                const link = planLink(window.location.origin, res.value.id, key);
                setMade({ id: res.value.id, key, link, plan });
                // Its maker is going, and can make every time they offered.
                void sendAnswer(res.value.id, key, { name: app.state.me.name, choice: "yes", can: plan.times.map((_, i) => i), bring: [] }, true);
                keepPlanName(res.value.id, plan.title);
                void keepInSelfChat(app, link);
                return true;
              }} />
            </motion.div>
          )}
        </AnimatePresence>
      </Sheet>
      {made && <SendInChat link={made.link} open={picking} onClose={() => setPicking(false)} onSent={close} />}
      <AnimatePresence>{viewing && <PlanOverlay key="plan" id={viewing.id} planKey={viewing.key} onClose={() => setViewing(null)} />}</AnimatePresence>
    </>
  );
}

function PlanMade({ made, onSendInChat, onOpen }: { made: Made; onSendInChat: () => void; onOpen: () => void }) {
  const { t, locale, format } = useI18n();
  const canShare = useCanShare();
  const [copied, setCopied] = useState(false);
  const { plan } = made;
  // Its maker's own photo for the background, when they chose one.
  const ownPhoto = usePlanPhoto(made.id, made.key, plan.photo);
  const own = ownPhoto.url;
  // The sheet keeps the plan's colour (as the form had it while it was being made), so the picture melts into its own colour.
  const tint = (plan.photo && ownPhoto.tint) || coverTint(plan.cover);
  useEffect(() => {
    const root = document.documentElement.style;
    const was = root.getPropertyValue("--plan-sheet");
    root.setProperty("--plan-sheet", tint);
    return () => {
      if (was) root.setProperty("--plan-sheet", was);
      else root.removeProperty("--plan-sheet");
    };
  }, [tint]);
  // The form was likely scrolled down to its button (or by the keys): the plan made starts at the top, its title whole and
  // unfaded. The sheet's scroller is the box round its body, not the body.
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scroller = ref.current?.closest<HTMLElement>(".sheet-scroll");
    if (scroller) scroller.scrollTop = 0;
  }, []);
  const first = plan.times[0].start;
  const copy = async () => {
    if (await copyText(made.link)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };
  const share = () => void navigator.share({ title: plan.title, url: made.link }).catch(() => {});
  return (
    <div ref={ref} className="flex flex-col gap-4 px-5 pb-6 md:px-6" data-plan-made>
      {/* As the invitation itself opens: the picture edge to edge, melting into the sheet's own colour (taken from it), and the
          name and time set under it on that colour, not on a dark band laid over the picture. */}
      <div className="-mx-5 flex flex-col items-center md:-mx-6" data-plan-made-cover>
        <PlanCover size="card" cover={plan.cover} photo={own} className="h-[248px] w-full [text-shadow:none] [mask-image:linear-gradient(180deg,transparent,black_16%,black_40%,transparent_96%)]" />
        <div className="relative -mt-[62px] flex max-w-full flex-col items-center gap-1.5 px-6 text-center">
          <span className={cn("line-clamp-2 text-[30px] leading-[1.08] break-words text-white", planFontClass(plan.font))} dir="auto">{plan.title}</span>
          <span className="text-[15px] font-medium text-white/75" suppressHydrationWarning>
            {plan.times.length > 1 ? t("chats.plan.finding") : `${dayWords(first, locale)} · ${hoursWords(plan.times[0], format)}`}
          </span>
        </div>
      </div>
      {/* The link itself, whole on one line, to copy. */}
      <div className="glass flex h-12 items-center gap-2 rounded-2xl ps-4 pe-1.5">
        <span dir="ltr" className="min-w-0 flex-1 truncate text-[14px] text-muted-foreground" data-plan-link>{made.link}</span>
        <button type="button" onClick={() => void copy()} aria-live="polite" data-done={copied ? "" : undefined} className="done-fill relative flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-foreground/[0.07] px-3 text-[13.5px] font-semibold transition-[background-color,scale] hover:bg-foreground/[0.1] active:scale-[0.96]">
          <SwapMark on={copied} from={<Copy size={15} strokeWidth={2} />} to={<Check size={15} strokeWidth={2.4} />} />
          <span className="relative"><MorphText text={copied ? t("common.copied") : t("chats.plan.copyLink")} /></span>
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {canShare && (
          <Button className="w-full" onClick={share}>
            <Share2 size={17} strokeWidth={2} aria-hidden /> {t("chats.plan.shareLink")}
          </Button>
        )}
        <Button variant={canShare ? "glass" : "metal"} className="w-full" onClick={onSendInChat}>
          <MessageCircle size={17} strokeWidth={2} aria-hidden /> {t("chats.plan.sendInChat")}
        </Button>
        <Button variant="glass" className="w-full" onClick={onOpen} data-plan-open>
          <ExternalLink size={17} strokeWidth={2} aria-hidden /> {t("chats.plan.open")}
        </Button>
      </div>
    </div>
  );
}

// The link sent as a message in the chat picked.
function SendInChat({ link, open, onClose, onSent }: { link: string; open: boolean; onClose: () => void; onSent: () => void }) {
  const { t } = useI18n();
  const { send, state, toast } = useApp();
  return (
    <ForwardSheet
      open={open}
      onClose={onClose}
      chatIds={[]}
      title={t("chats.plan.sendInChat")}
      onPick={(chatId: Id) => {
        const sent = send(chatId, { kind: "text", body: link });
        const to = state.chats.find((c) => c.id === chatId)?.name;
        toast(sent ? (to ? t("calls.link.sentTo", { name: to }) : t("calls.link.sentToChat")) : t("calls.link.cantSend"));
        onClose();
        if (sent) onSent();
      }}
    />
  );
}

// The link kept in the chat with yourself as the plan is made. The chat is made first if there isn't one yet; it reaches this
// browser's list a moment later, so the message waits for it (send() answers null until the chat is there).
async function keepInSelfChat(app: ReturnType<typeof useApp>, link: string): Promise<void> {
  const me = app.state.me.id;
  let id = app.state.chats.find((c) => c.kind === "direct" && c.memberIds.length > 0 && c.memberIds.every((m) => m === me))?.id;
  if (!id) {
    const res = await openDirect(me).catch(() => null);
    if (!res?.ok) return;
    id = res.chatId;
  }
  for (let i = 0; i < 25; i++) {
    if (app.send(id, { kind: "text", body: link })) return;
    await new Promise((r) => window.setTimeout(r, 300));
  }
}
