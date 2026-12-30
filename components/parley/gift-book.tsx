"use client";

// The book of who gave what, kept for its maker alone: the total, every envelope and every cash gift written in by hand, saved as a
// spreadsheet; and the card with their UPI code to stand on a table at the venue.
import { useEffect, useRef, useState } from "react";
import { BanknoteArrowUp, Check, Download, HandHeart, Printer, QrCode, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { amountFromText, deviceCurrency, formatPrice, shortPrice } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { qrShape } from "@/lib/qr-shape";
import { ENVELOPES, GIFT_CENTS_MAX, GIFT_NAME, giftSheet, giftTotals, upiCode, type Gift, type GiftKept, type PlanGifts } from "@/lib/plan-gifts";
import { useI18n } from "./i18n";
import { Envelope, envFile } from "./gift-envelope";
import { RollText } from "./roll-text";
import { Button, FloatField, Sheet, Unfold } from "./ui";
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

export function GiftBook({ open, gifts, list, title, onClose, onOpen, onAdd, onRemove }: { open: boolean; gifts?: PlanGifts; list: GiftKept[]; title: string; onClose: () => void; onOpen: (id: string) => void; onAdd: (g: Gift) => Promise<boolean>; onRemove: (g: GiftKept) => Promise<void> }) {
  const { t, locale, format } = useI18n();
  const [adding, setAdding] = useState(false);
  const [card, setCard] = useState(false);
  const [asked, setAsked] = useState<string | null>(null);
  // Unopened ones stay a surprise: they are not in the list or the total until they are opened.
  const seen = list.filter((g) => g.cash || g.reply.opened).sort((a, b) => b.at - a.at);
  const waiting = list.length - seen.length;
  const totals = giftTotals(seen);
  const big = totals[0];
  const key = "flex h-[68px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[22px] glass-tile px-1.5 text-[13px] leading-[16px] font-semibold transition-transform active:scale-[0.96]";
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("chats.plan.giftBook")} className="invite-sheet h-[min(92dvh,820px)] md:max-w-[480px]">
        <div className="flex flex-col gap-4 px-4 pb-6 md:px-5" data-gift-book-sheet>
          <div className="flex flex-col items-center pt-1 text-center" data-gift-total>
            <span className="text-[44px] leading-[52px] font-bold tracking-[-0.035em]"><RollText text={shortPrice(big?.cents ?? 0, big?.cur ?? (gifts?.upi ? "INR" : deviceCurrency(browserRegion())), locale)} /></span>
            {totals.slice(1).map((x) => <span key={x.cur} className="text-[17px] font-semibold text-muted-foreground">{formatPrice(x.cents, x.cur, locale)}</span>)}
            {!!big?.cash && big.cash !== big.cents && <span className="text-[14px] text-muted-foreground">{t("chats.plan.giftCashPart", { amount: shortPrice(big.cash, big.cur, locale) })}</span>}
          </div>
          <div className="flex gap-2">
            {gifts?.upi && (
              <button type="button" onClick={() => setCard(true)} className={key} data-gift-card-open>
                <QrCode size={20} strokeWidth={1.9} aria-hidden /> <span className="line-clamp-2 text-balance">{t("chats.plan.giftCard")}</span>
              </button>
            )}
            <button type="button" onClick={() => setAdding((v) => !v)} aria-expanded={adding} className={key} data-gift-cash>
              <BanknoteArrowUp size={20} strokeWidth={1.9} aria-hidden /> <span className="line-clamp-2 text-balance">{t("chats.plan.giftCash")}</span>
            </button>
            <button
              type="button"
              disabled={!seen.length}
              onClick={() => save(new Blob([giftSheet(seen, [t("chats.plan.giftName"), t("chats.plan.costAmount"), t("chats.plan.currency"), t("chats.plan.giftGot"), t("chats.plan.giftWish"), t("thread.schedule.date")], (g) => t(g.cash ? "chats.plan.giftCashWord" : g.reply.got ? "chats.plan.giftGot" : "thread.info.sent"), (at) => format.date(at))], { type: "text/csv;charset=utf-8" }), `${fileName(title)}.csv`)}
              className={cn(key, "disabled:opacity-40")}
              data-gift-save
            >
              <Download size={20} strokeWidth={1.9} aria-hidden /> <span className="line-clamp-2 text-balance">{t("chats.plan.giftSave")}</span>
            </button>
          </div>
          <AnimatePresence initial={false}>
            {adding && (
              <Unfold key="cash">
                <CashForm cur={gifts?.upi ? "INR" : deviceCurrency(browserRegion())} onAdd={async (g) => { const ok = await onAdd(g); if (ok) { haptic("success"); setAdding(false); } return ok; }} />
              </Unfold>
            )}
          </AnimatePresence>
          {waiting > 0 && (
            <button type="button" onClick={() => onOpen(list.find((g) => !g.cash && !g.reply.opened)!.id)} className="flex min-h-[60px] items-center gap-3.5 rounded-[22px] glass-tile px-3.5 py-2.5 text-start transition-transform active:scale-[0.985]" data-gift-waiting>
              <Envelope env={list.find((g) => !g.cash && !g.reply.opened)!.env} w={56} pose={{ side: "back" }} />
              <span className="min-w-0 flex-1 text-[16px] font-semibold">{t("chats.plan.giftToOpen", { count: waiting })}</span>
            </button>
          )}
          {seen.length === 0 && waiting === 0 && <p className="py-6 text-center text-[15px] text-muted-foreground">{t("chats.plan.giftNone")}</p>}
          <ul className="flex flex-col gap-2">
            {seen.map((g) => (
              <li key={g.id} className="relative flex items-center rounded-[22px] glass-tile" data-gift-row={g.cash ? "cash" : g.reply.got ? "got" : "opened"}>
                <button type="button" disabled={g.cash} onClick={() => onOpen(g.id)} className="flex min-h-[68px] min-w-0 flex-1 items-center gap-3.5 px-3.5 py-2.5 text-start">
                  {g.cash ? (
                    <span aria-hidden className="grid h-[38px] w-14 shrink-0 place-items-center"><BanknoteArrowUp size={24} strokeWidth={1.7} className="text-muted-foreground" /></span>
                  ) : (
                    <Envelope env={g.env} w={56} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] font-semibold" dir="auto">{g.name}</span>
                    <span className="block truncate text-[13px] text-muted-foreground" dir="auto">{g.words ?? format.date(g.at)}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end">
                    <span className="text-[16px] font-semibold tabular-nums">{shortPrice(g.cents, g.cur, locale)}</span>
                    <span className="flex h-[18px] items-center gap-1.5 text-[#7ee2a0]">
                      {g.reply.thanks && <HandHeart size={14} strokeWidth={2} aria-hidden className="text-[#ffd98a]" />}
                      {(g.reply.got || g.cash) && <Check size={15} strokeWidth={2.6} aria-label={t("chats.plan.giftGot")} />}
                    </span>
                  </span>
                </button>
                {g.cash && (
                  <button type="button" onClick={() => (asked === g.id ? void onRemove(g) : setAsked(g.id))} onBlur={() => setAsked(null)} aria-label={`${t("common.delete")}: ${g.name}`} className={cn("me-2 grid h-10 shrink-0 place-items-center rounded-full px-3 text-[13px] font-semibold transition-colors", asked === g.id ? "bg-(--danger) text-white" : "text-muted-foreground")} data-gift-remove>
                    {asked === g.id ? t("common.delete") : <Trash2 size={17} strokeWidth={1.9} aria-hidden />}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
      {gifts?.upi && card && <VenueCard gifts={gifts} title={title} onClose={() => setCard(false)} />}
    </>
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
    <form className="flex flex-col gap-2.5 pt-1" onSubmit={(e) => { e.preventDefault(); if (!ok) return; setBusy(true); void onAdd({ name: name.trim(), cents, cur, env: 0, cash: true }).then(() => setBusy(false)); }} data-gift-cash-form>
      <FloatField id="cash-name" label={t("chats.plan.giftName")} value={name} onChange={setName} maxLength={GIFT_NAME} dir="auto" autoComplete="off" />
      <FloatField id="cash-amount" label={`${t("chats.plan.costAmount")} (${cur})`} value={amount} onChange={setAmount} inputMode="decimal" maxLength={12} autoComplete="off" />
      <Button type="submit" disabled={!ok} data-gift-cash-add>{t("chats.plan.giftCash")}</Button>
    </form>
  );
}

// ----- The card for the venue -----

const [W, H] = [1200, 1700];
const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Drawn once, at the size of a printed card (A6 at about 290 dots to the inch), so what is shown, saved and printed is one picture.
async function drawCard(el: HTMLCanvasElement, env: number, gifts: PlanGifts, words: { head: string; title: string; scan: string }) {
  const g = el.getContext("2d");
  const code = upiCode(gifts);
  const shape = code ? qrShape(code) : null;
  if (!g || !shape) return;
  const [paper, coin] = await Promise.all([picture(envFile(env)), picture("/invites/coin.webp?v=2")]);
  const e = ENVELOPES[env];
  el.width = W;
  el.height = H;
  // The envelope's own paper, turned to stand upright.
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(Math.PI / 2);
  g.drawImage(paper, -H / 2, -W / 2, H, W);
  g.restore();
  // A cream plate for the words and the code.
  const [px, py, pw, ph] = [150, 190, W - 300, H - 380];
  g.save();
  g.shadowColor = "rgb(0 0 0 / 0.4)";
  g.shadowBlur = 50;
  g.shadowOffsetY = 18;
  g.fillStyle = "#fcf6e9";
  g.beginPath();
  g.roundRect(px, py, pw, ph, 54);
  g.fill();
  g.restore();
  g.strokeStyle = "#c79a45";
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(px + 24, py + 24, pw - 48, ph - 48, 36);
  g.stroke();
  g.drawImage(coin, W / 2 - 105, py - 105, 210, 210);
  g.textAlign = "center";
  g.fillStyle = "#4a2410";
  const fit = (text: string, size: number, weight: string, face: string, y: number, max = pw - 150, lines = 1) => {
    let s = size;
    let rows = [text];
    for (;;) {
      g.font = `${weight} ${s}px ${face}`;
      rows = [];
      let now = "";
      for (const word of text.split(/\s+/)) {
        const next = now ? `${now} ${word}` : word;
        if (now && g.measureText(next).width > max) (rows.push(now), (now = word));
        else now = next;
      }
      rows.push(now);
      if ((rows.length <= lines && rows.every((r) => g.measureText(r).width <= max)) || s < 24) break;
      s -= 3;
    }
    rows.forEach((r, i) => g.fillText(r, W / 2, y + i * s * 1.14));
    return y + (rows.length - 1) * s * 1.14;
  };
  const serif = "Georgia, 'Noto Serif', 'Noto Serif Devanagari', 'Noto Serif Gujarati', serif";
  const sans = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif";
  const y = fit(words.title, 76, "700", serif, py + 200, pw - 150, 2);
  fit(words.head, 44, "500", sans, y + 74);
  const q = 580;
  const qy = Math.max(y + 126, py + 420);
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(W / 2 - q / 2 - 34, qy, q + 68, q + 68, 44);
  g.fill();
  g.save();
  g.translate(W / 2 - q / 2, qy + 34);
  g.scale(q / shape.size, q / shape.size);
  g.fillStyle = "#1f1712";
  g.fill(new Path2D(shape.path));
  g.restore();
  g.fillStyle = "#4a2410";
  fit(words.scan, 40, "600", sans, qy + q + 134);
  g.globalAlpha = 0.72;
  [gifts.name, gifts.upi].filter((x): x is string => !!x).forEach((x, i) => fit(x, 34, "500", sans, qy + q + 188 + i * 44));
  g.globalAlpha = 1;
  el.dataset.drawn = e.id;
}

function VenueCard({ gifts, title, onClose }: { gifts: PlanGifts; title: string; onClose: () => void }) {
  const { t } = useI18n();
  const [env, setEnv] = useState(0);
  const el = useRef<HTMLCanvasElement>(null);
  const words = { head: t("chats.plan.giftTitle"), title, scan: t("chats.plan.giftScan") };
  const said = JSON.stringify(words);
  useEffect(() => {
    if (el.current) void drawCard(el.current, env, gifts, JSON.parse(said)).catch(() => undefined);
  }, [env, gifts, said]);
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
    <Sheet open onClose={onClose} title={t("chats.plan.giftCard")} className="invite-sheet md:max-w-[440px]" layer="z-[58]">
      <div className="flex flex-col items-center gap-4 px-5 pb-6" data-gift-venue>
        <canvas ref={el} width={W} height={H} role="img" aria-label={`${title}. ${t("chats.plan.giftScan")}: ${gifts.upi}`} className="h-[min(56dvh,500px)] w-auto rounded-[14px] shadow-[0_18px_44px_rgb(0_0_0/0.4)]" />
        <div role="radiogroup" aria-label={t("chats.plan.giftEnvelope")} className="flex gap-2.5">
          {ENVELOPES.map((e, i) => (
            <button key={e.id} type="button" role="radio" aria-checked={env === i} aria-label={`${t("chats.plan.giftEnvelope")} ${i + 1}`} onClick={() => { haptic("light"); setEnv(i); }} className={cn("size-10 rounded-full bg-cover bg-center transition-[box-shadow,scale] active:scale-90", env === i ? "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_#fff]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]")} style={{ backgroundImage: `url(${envFile(i)})` }} data-gift-card-env={i} />
          ))}
        </div>
        <div className="grid w-full grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={() => void print()} data-gift-print><Printer size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.giftPrint")}</Button>
          <Button onClick={() => void blob().then((b) => b && save(b, `${fileName(title)}.png`))} data-gift-card-save><Download size={17} strokeWidth={1.9} aria-hidden /> {t("common.save")}</Button>
        </div>
      </div>
    </Sheet>
  );
}
