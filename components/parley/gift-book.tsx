"use client";

// The book of who gave what, kept for its maker alone: the total, every envelope and every cash gift written in by hand, saved as a
// spreadsheet; and the card with their UPI code to stand on a table at the venue.
import { useEffect, useRef, useState } from "react";
import { Check, Download, HandHeart, Plus, Printer, QrCode } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { amountFromText, deviceCurrency, amountFit, formatPrice } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { qrShape } from "@/lib/qr-shape";
import { GIFT_CENTS_MAX, GIFT_NAME, giftSheet, giftTotals, upiCode, upiOf, type Gift, type GiftKept, type PlanGifts } from "@/lib/plan-gifts";
import { LETTER_SETS, lightOf, type LetterLook } from "@/lib/letter-art";
import { useI18n } from "./i18n";
import { Letter, Paper } from "./letter";
import { paint, picture } from "./letter-paint";
import { RollText } from "./roll-text";
import { Button, FloatField, Segmented, Sheet, Unfold } from "./ui";
import { AnimatePresence } from "motion/react";

function save(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}
const fileName = (title: string) => title.replace(/[^\p{L}\p{N} _-]+/gu, "").trim().slice(0, 60) || "Parley";

export function GiftBook({ open, gifts, list, title, link, onClose, onOpen, onAdd, onRemove }: { open: boolean; gifts?: PlanGifts; list: GiftKept[]; title: string; link: string; onClose: () => void; onOpen: (id: string) => void; onAdd: (g: Gift) => Promise<boolean>; onRemove: (g: GiftKept) => Promise<void> }) {
  const { t, locale, format } = useI18n();
  const cur = gifts?.cur ?? deviceCurrency(browserRegion());
  const [adding, setAdding] = useState(false);
  const [card, setCard] = useState(false);
  const [asked, setAsked] = useState<string | null>(null);
  // Unopened ones stay a surprise: they are not in the list or the total until they are opened.
  const seen = list.filter((g) => g.cash || g.reply.opened).sort((a, b) => b.at - a.at);
  const waiting = list.length - seen.length;
  const totals = giftTotals(seen);
  const big = totals[0];
  const sum = formatPrice(big?.cents ?? 0, big?.cur ?? cur, locale);
  const key = "flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full glass-tile px-3 text-[15px] font-semibold transition-transform active:scale-[0.96]";
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("chats.plan.giftBook")} className="invite-sheet h-[min(92dvh,820px)] md:max-w-[480px]">
        <div className="flex flex-col gap-4 px-4 pb-6 md:px-5" data-gift-book-sheet>
          <div className={cn("flex flex-col items-center pt-1 text-center", !totals.length && !gifts?.ways?.length && "hidden")} data-gift-total>
            <span className="max-w-full font-bold tracking-[-0.035em]" style={{ fontSize: `${44 * amountFit(sum, 12)}px`, lineHeight: "52px" }}><RollText text={sum} /></span>
            {totals.slice(1).map((x) => <span key={x.cur} className="text-[17px] font-semibold text-muted-foreground">{formatPrice(x.cents, x.cur, locale)}</span>)}
            {!!big?.cash && big.cash !== big.cents && <span className="text-[14px] text-muted-foreground">{t("chats.plan.giftCashPart", { amount: formatPrice(big.cash, big.cur, locale) })}</span>}
          </div>
          <div className="flex gap-2">
            {gifts && <button type="button" onClick={() => setCard(true)} aria-label={t("chats.plan.giftCard")} className={key} data-gift-card-open><QrCode size={17} strokeWidth={2} aria-hidden className="shrink-0" /> <span className="truncate">{t("channels.info.qr")}</span></button>}
            <button type="button" onClick={() => setAdding((v) => !v)} aria-expanded={adding} aria-label={t("chats.plan.giftCash")} className={key} data-gift-cash><Plus size={18} strokeWidth={2.1} aria-hidden className={cn("shrink-0 transition-transform duration-200", adding && "rotate-45")} /> <span className="truncate">{t("chats.plan.giftCashWord")}</span></button>
            <button
              type="button"
              disabled={!seen.length}
              aria-label={t("chats.plan.giftSave")}
              onClick={() => save(new Blob([giftSheet(seen, [t("chats.plan.giftName"), t("chats.plan.costAmount"), t("chats.plan.currency"), t("chats.plan.giftGot"), t("chats.plan.giftNote"), t("chats.plan.giftAims"), t("thread.schedule.date")], (g) => t(g.cash ? "chats.plan.giftCashWord" : g.reply.got ? "chats.plan.giftGot" : g.cents ? "thread.info.sent" : "chats.plan.giftJustNote"), (at) => format.date(at))], { type: "text/csv;charset=utf-8" }), `${fileName(title)}.csv`)}
              className={cn(key, "disabled:opacity-40")}
              data-gift-save
            >
              <Download size={17} strokeWidth={2} aria-hidden className="shrink-0" /> <span className="truncate">{t("common.save")}</span>
            </button>
          </div>
          <AnimatePresence initial={false}>
            {adding && (
              <Unfold key="cash">
                <CashForm cur={cur} onAdd={async (g) => { const ok = await onAdd(g); if (ok) { haptic("success"); setAdding(false); } return ok; }} />
              </Unfold>
            )}
          </AnimatePresence>
          {waiting > 0 && (
            <button type="button" onClick={() => onOpen(list.find((g) => !g.cash && !g.reply.opened)!.id)} className="flex min-h-[60px] items-center gap-3.5 rounded-[22px] glass-tile px-3.5 py-2.5 text-start transition-transform active:scale-[0.985]" data-gift-waiting>
              <Letter look={list.find((g) => !g.cash && !g.reply.opened)!.look} w={62} pose={{ turn: 1 }} />
              <span className="min-w-0 flex-1 text-[16px] font-semibold">{t("chats.plan.giftToOpen", { count: waiting })}</span>
            </button>
          )}
          {seen.length === 0 && waiting === 0 && <p className="py-6 text-center text-[15px] text-muted-foreground">{t("chats.plan.giftNone")}</p>}
          <ul className="flex flex-col gap-2">
            {seen.map((g) => {
              const amount = g.cents > 0 ? formatPrice(g.cents, g.cur, locale) : "";
              const got = !!g.reply.got || !!g.cash;
              return (
                <li key={g.id} className="relative flex items-center rounded-[22px] glass-tile" data-gift-row={g.cash ? "cash" : g.reply.got ? "got" : "opened"}>
                  <button type="button" aria-expanded={g.cash ? asked === g.id : undefined} onClick={() => (g.cash ? setAsked(asked === g.id ? null : g.id) : onOpen(g.id))} className="flex min-h-[68px] min-w-0 flex-1 items-center gap-3.5 px-3.5 py-2.5 text-start" data-gift-row-open>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {g.cash ? <img src="/letters/cash.webp" alt="" width={66} height={35} className="-mx-0.5 h-[35px] w-[66px] shrink-0" draggable={false} /> : <Letter look={g.look} w={62} />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[16px] font-semibold" dir="auto">{g.name}</span>
                      <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
                        {g.reply.thanks && <HandHeart size={14} strokeWidth={2} aria-hidden className="shrink-0" />}
                        <span className="truncate" dir="auto">{g.words ?? format.date(g.at)}</span>
                      </span>
                    </span>
                    {amount && asked !== g.id && (
                      <span className="flex shrink-0 items-center gap-2" data-gift-row-amount>
                        <span className={cn("font-semibold tabular-nums", !got && "text-muted-foreground")} style={{ fontSize: `${16 * amountFit(amount, 12)}px` }}>{amount}</span>
                        <Got on={got} label={t("chats.plan.giftGot")} />
                      </span>
                    )}
                  </button>
                  {g.cash && asked === g.id && <button type="button" onClick={() => void onRemove(g)} aria-label={`${t("common.delete")}: ${g.name}`} className="me-3.5 h-10 shrink-0 rounded-full bg-(--danger) px-4 text-[14px] font-semibold text-white transition-transform active:scale-95" data-gift-remove>{t("common.delete")}</button>}
                </li>
              );
            })}
          </ul>
        </div>
      </Sheet>
      {gifts && card && <VenueCard gifts={gifts} title={title} link={link} onClose={() => setCard(false)} />}
    </>
  );
}

// Whether it has come, in the same ring that is ticked when an envelope is opened (gift-stage.tsx): empty until then.
function Got({ on, label }: { on: boolean; label: string }) {
  return on ? (
    <span role="img" aria-label={label} className="grid size-[19px] shrink-0 place-items-center rounded-full bg-[#7ee2a0] text-[#10301f]"><Check size={12} strokeWidth={3.4} aria-hidden /></span>
  ) : (
    <span aria-hidden className="size-[19px] shrink-0 rounded-full shadow-[inset_0_0_0_1.75px_rgb(255_255_255/0.32)]" />
  );
}

function CashForm({ cur, onAdd }: { cur: string; onAdd: (g: Gift) => Promise<boolean> }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const cents = amountFromText(amount, cur) ?? 0;
  const ok = !!name.trim() && cents > 0 && cents <= GIFT_CENTS_MAX && !busy;
  return (
    <form className="flex flex-col gap-2.5 pt-1" onSubmit={(e) => { e.preventDefault(); if (!ok) return; setBusy(true); void onAdd({ name: name.trim(), cents, cur, look: LETTER_SETS[0], cash: true }).then(() => setBusy(false)); }} data-gift-cash-form>
      <FloatField id="cash-name" label={t("chats.plan.giftName")} value={name} onChange={setName} maxLength={GIFT_NAME} dir="auto" autoComplete="off" />
      <FloatField id="cash-amount" label={`${t("chats.plan.costAmount")} (${cur})`} value={amount} onChange={setAmount} inputMode="decimal" maxLength={18} autoComplete="off" />
      <Button type="submit" disabled={!ok} data-gift-cash-add>{t("chats.plan.giftCash")}</Button>
    </form>
  );
}

// ----- The card for the venue -----

const [W, H] = [1200, 1700];

// Drawn once, at the size of a printed card (A6 at about 290 dots to the inch), so what is shown, saved and printed is one picture: the
// paper and print of an envelope, its stamp, and the code. Phones at the party scan it to send an envelope (or, for a UPI ID, to pay).
async function drawCard(el: HTMLCanvasElement, look: LetterLook, code: string, words: { title: string; scan: string; under: string[] }) {
  const g = el.getContext("2d");
  const shape = qrShape(code);
  if (!g || !shape) return;
  const [paper, card, stamp] = await Promise.all([paint("front", look.paper, 1050), picture("card"), picture(`st-${look.stamp}`), document.fonts.load("100px invite-12"), document.fonts.load("500 60px invite-13")]);
  el.width = W;
  el.height = H;
  // The paper stood on its end, larger than it is cut, so its own edges aren't seen.
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(Math.PI / 2);
  g.drawImage(paper, -H * 0.54, -W * 0.54, H * 1.08, W * 1.08);
  g.restore();
  const [px, py, pw, ph] = [120, 150, W - 240, H - 300];
  g.save();
  g.shadowColor = "rgb(20 12 4 / 0.42)";
  g.shadowBlur = 40;
  g.shadowOffsetX = 6;
  g.shadowOffsetY = 18;
  g.drawImage(card, px, py, pw, ph);
  g.restore();
  g.drawImage(stamp, W / 2 - 118, py + 64, 236, 236);
  g.textAlign = "center";
  g.fillStyle = "#2b2621";
  const fit = (text: string, size: number, weight: string, y: number, lines: number, face: string) => {
    let k = size;
    let rows: string[] = [];
    for (;;) {
      g.font = `${weight} ${k}px ${face}`;
      rows = [];
      let now = "";
      for (const word of text.split(/\s+/)) { const next = now ? `${now} ${word}` : word; if (now && g.measureText(next).width > pw - 150) (rows.push(now), (now = word)); else now = next; }
      rows.push(now);
      if ((rows.length <= lines && rows.every((r) => g.measureText(r).width <= pw - 150)) || k < 26) break;
      k -= 3;
    }
    rows.forEach((r, i) => g.fillText(r, W / 2, y + i * k * 1.12));
    return y + (rows.length - 1) * k * 1.12;
  };
  const y = fit(words.title, 104, "400", py + 430, 2, `invite-12, ${sans}`);
  const q = 560;
  const qy = Math.max(y + 70, py + 500);
  g.save();
  g.translate(W / 2 - q / 2, qy);
  g.scale(q / shape.size, q / shape.size);
  g.fillStyle = lightOf(look.paper) < 0.42 ? look.paper : "#2b2621";
  g.fill(new Path2D(shape.path));
  g.restore();
  fit(words.scan, 54, "500", qy + q + 96, 2, `invite-13, ${sans}`);
  g.fillStyle = "#6b6156";
  words.under.forEach((x, i) => fit(x, 38, "500", qy + q + 156 + i * 46, 1, `invite-13, ${sans}`));
  el.dataset.drawn = code.slice(0, 6);
}
const sans = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif";

function VenueCard({ gifts, title, link, onClose }: { gifts: PlanGifts; title: string; link: string; onClose: () => void }) {
  const { t } = useI18n();
  const [at, setAt] = useState(0);
  const upi = upiCode(gifts);
  const [way, setWay] = useState<"invite" | "upi">("invite");
  const el = useRef<HTMLCanvasElement>(null);
  const code = way === "upi" && upi ? upi : link;
  const scan = t(way === "upi" ? "chats.plan.giftScan" : "chats.plan.giftScanInvite");
  const said = JSON.stringify({ title, scan, under: way === "upi" ? [gifts.name, upiOf(gifts)].filter(Boolean) : [] });
  useEffect(() => {
    if (el.current) void drawCard(el.current, LETTER_SETS[at], code, JSON.parse(said)).catch(() => undefined);
  }, [at, code, said]);
  const blob = () => new Promise<Blob | null>((r) => (el.current ? el.current.toBlob(r, "image/png") : r(null)));
  const print = async () => {
    const b = await blob();
    if (!b) return;
    const src = URL.createObjectURL(b);
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;inset:auto 0 0 auto;width:1px;height:1px;opacity:0;border:0";
    document.body.append(f);
    const doc = f.contentDocument!;
    const css = doc.createElement("style");
    css.textContent = "@page{margin:10mm}body{margin:0;display:grid;place-items:center;height:96vh}img{max-width:100%;max-height:96vh}";
    const img = doc.createElement("img");
    img.onload = () => {
      f.contentWindow?.print();
      window.setTimeout(() => (f.remove(), URL.revokeObjectURL(src)), 60_000);
    };
    img.src = src;
    doc.head.append(css);
    doc.body.append(img);
  };
  return (
    <Sheet open onClose={onClose} title={t("channels.info.qr")} className="invite-sheet md:max-w-[440px]" layer="z-[58]">
      <div className="flex flex-col items-center gap-4 pb-6" data-gift-venue>
        {upi && <div className="w-full px-5"><Segmented id="gift-card-way" label={t("chats.plan.giftCard")} value={way} onChange={setWay} options={[{ value: "invite", label: t("chats.plan.giftSend") }, { value: "upi", label: "UPI" }]} /></div>}
        <canvas ref={el} width={W} height={H} role="img" aria-label={`${title}. ${scan}`} className="h-[min(52dvh,480px)] w-auto rounded-[14px] shadow-[0_18px_44px_rgb(0_0_0/0.4)]" />
        <div role="radiogroup" aria-label={t("chats.plan.giftPaper")} className="flex w-full gap-3 overflow-x-auto px-5 py-1.5 [scrollbar-width:none]">
          {LETTER_SETS.map((e, i) => (
            <button key={i} type="button" role="radio" aria-checked={at === i} aria-label={`${t("chats.plan.giftPaper")} ${i + 1}`} onClick={() => { haptic("light"); setAt(i); }} className={cn("size-11 shrink-0 overflow-hidden rounded-full transition-[box-shadow,scale] active:scale-90", at === i ? "shadow-[0_0_0_2.5px_var(--background),0_0_0_4px_#fff]" : "opacity-90")} data-gift-card-env={i}><Paper part="front" hex={e.paper} w={64} className="size-full object-cover" /></button>
          ))}
        </div>
        <div className="grid w-full grid-cols-2 gap-2.5 px-5">
          <Button variant="glass" onClick={() => void print()} data-gift-print><Printer size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.giftPrint")}</Button>
          <Button onClick={() => void blob().then((b) => b && save(b, `${fileName(title)}.png`))} data-gift-card-save><Download size={17} strokeWidth={1.9} aria-hidden /> {t("common.save")}</Button>
        </div>
      </div>
    </Sheet>
  );
}
