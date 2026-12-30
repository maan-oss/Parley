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
import { GIFT_CENTS_MAX, GIFT_NAME, giftSheet, giftTotals, upiCode, upiOf, type Gift, type GiftKept, type PlanGifts } from "@/lib/plan-gifts";
import { PATTERNS, READY_LETTERS, tileUrl, type LetterLook } from "@/lib/letter-art";
import { useI18n } from "./i18n";
import { Letter } from "./letter";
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
  const key = "flex h-[68px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[22px] glass-tile px-1.5 text-[13px] leading-[16px] font-semibold transition-transform active:scale-[0.96]";
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("chats.plan.giftBook")} className="invite-sheet h-[min(92dvh,820px)] md:max-w-[480px]">
        <div className="flex flex-col gap-4 px-4 pb-6 md:px-5" data-gift-book-sheet>
          <div className={cn("flex flex-col items-center pt-1 text-center", !totals.length && !gifts?.ways?.length && "hidden")} data-gift-total>
            <span className="text-[44px] leading-[52px] font-bold tracking-[-0.035em]"><RollText text={shortPrice(big?.cents ?? 0, big?.cur ?? cur, locale)} /></span>
            {totals.slice(1).map((x) => <span key={x.cur} className="text-[17px] font-semibold text-muted-foreground">{formatPrice(x.cents, x.cur, locale)}</span>)}
            {!!big?.cash && big.cash !== big.cents && <span className="text-[14px] text-muted-foreground">{t("chats.plan.giftCashPart", { amount: shortPrice(big.cash, big.cur, locale) })}</span>}
          </div>
          <div className="flex gap-2">
            {gifts && (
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
              onClick={() => save(new Blob([giftSheet(seen, [t("chats.plan.giftName"), t("chats.plan.costAmount"), t("chats.plan.currency"), t("chats.plan.giftGot"), t("chats.plan.giftNote"), t("chats.plan.giftAims"), t("thread.schedule.date")], (g) => t(g.cash ? "chats.plan.giftCashWord" : g.reply.got ? "chats.plan.giftGot" : g.cents ? "thread.info.sent" : "chats.plan.giftJustNote"), (at) => format.date(at))], { type: "text/csv;charset=utf-8" }), `${fileName(title)}.csv`)}
              className={cn(key, "disabled:opacity-40")}
              data-gift-save
            >
              <Download size={20} strokeWidth={1.9} aria-hidden /> <span className="line-clamp-2 text-balance">{t("chats.plan.giftSave")}</span>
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
            {seen.map((g) => (
              <li key={g.id} className="relative flex items-center rounded-[22px] glass-tile" data-gift-row={g.cash ? "cash" : g.reply.got ? "got" : "opened"}>
                <button type="button" disabled={g.cash} onClick={() => onOpen(g.id)} className="flex min-h-[68px] min-w-0 flex-1 items-center gap-3.5 px-3.5 py-2.5 text-start">
                  {g.cash ? (
                    <span aria-hidden className="grid h-[41px] w-[62px] shrink-0 place-items-center"><BanknoteArrowUp size={24} strokeWidth={1.7} className="text-muted-foreground" /></span>
                  ) : (
                    <Letter look={g.look} w={62} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] font-semibold" dir="auto">{g.name}</span>
                    <span className="block truncate text-[13px] text-muted-foreground" dir="auto">{g.words ?? format.date(g.at)}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end">
                    {g.cents > 0 && <span className="text-[16px] font-semibold tabular-nums">{shortPrice(g.cents, g.cur, locale)}</span>}
                    <span className="flex h-[18px] items-center gap-1.5 text-[#7ee2a0]">
                      {g.reply.thanks && <HandHeart size={14} strokeWidth={2} aria-hidden className="text-(--foreground) opacity-70" />}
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
      {gifts && card && <VenueCard gifts={gifts} title={title} link={link} onClose={() => setCard(false)} />}
    </>
  );
}

const { id: _, ...PLAIN } = READY_LETTERS[0];
function CashForm({ cur, onAdd }: { cur: string; onAdd: (g: Gift) => Promise<boolean> }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const cents = amountFromText(amount, cur) ?? 0;
  const ok = !!name.trim() && cents > 0 && cents <= GIFT_CENTS_MAX && !busy;
  return (
    <form className="flex flex-col gap-2.5 pt-1" onSubmit={(e) => { e.preventDefault(); if (!ok) return; setBusy(true); void onAdd({ name: name.trim(), cents, cur, look: PLAIN, cash: true }).then(() => setBusy(false)); }} data-gift-cash-form>
      <FloatField id="cash-name" label={t("chats.plan.giftName")} value={name} onChange={setName} maxLength={GIFT_NAME} dir="auto" autoComplete="off" />
      <FloatField id="cash-amount" label={`${t("chats.plan.costAmount")} (${cur})`} value={amount} onChange={setAmount} inputMode="decimal" maxLength={12} autoComplete="off" />
      <Button type="submit" disabled={!ok} data-gift-cash-add>{t("chats.plan.giftCash")}</Button>
    </form>
  );
}

// ----- The card for the venue -----

const [W, H] = [1200, 1700];
const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Drawn once, at the size of a printed card (A6 at about 290 dots to the inch), so what is shown, saved and printed is one picture: the
// paper and print of an envelope, its stamp, and the code. Phones at the party scan it to send an envelope (or, for a UPI ID, to pay).
async function drawCard(el: HTMLCanvasElement, look: LetterLook, code: string, words: { title: string; scan: string; under: string[] }) {
  const g = el.getContext("2d");
  const shape = qrShape(code);
  if (!g || !shape) return;
  const stamp = await picture(`/letters/st-${look.stamp}.webp?v=1`);
  el.width = W;
  el.height = H;
  g.fillStyle = look.paper;
  g.fillRect(0, 0, W, H);
  const tile = PATTERNS[look.pattern];
  const url = tileUrl(look.pattern, look.print, 3.4);
  if (tile && url) {
    const p = g.createPattern(await picture(url.slice(5, -2)), "repeat");
    if (p) (g.fillStyle = p), g.fillRect(0, 0, W, H);
  } else {
    g.save();
    g.lineWidth = 46;
    for (let i = -H; i < W + H; i += 92) (g.strokeStyle = (i / 92) % 2 ? look.print : "#2b4ec2"), g.beginPath(), g.moveTo(i, H), g.lineTo(i + H, 0), g.stroke();
    g.fillStyle = look.paper;
    g.fillRect(52, 52, W - 104, H - 104);
    g.restore();
  }
  const [px, py, pw, ph] = [130, 220, W - 260, H - 350];
  g.save();
  g.shadowColor = "rgb(40 20 8 / 0.3)";
  g.shadowBlur = 44;
  g.shadowOffsetY = 14;
  g.fillStyle = "#fffaf0";
  g.beginPath();
  g.roundRect(px, py, pw, ph, 46);
  g.fill();
  // The stamp, at a tilt over the top of it, its edge of holes.
  g.translate(W / 2, py + 14);
  g.rotate(-0.06);
  g.shadowBlur = 18;
  g.shadowOffsetY = 6;
  g.fillStyle = "#fffdf6";
  g.beginPath();
  const s = 124;
  for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const a = -s + (i * 2 * s) / 9; const m = s / 9; const q = (x: number, y: number): [number, number] => (k === 0 ? [x, y] : k === 1 ? [-y, x] : k === 2 ? [-x, -y] : [y, -x]); const [x0, y0] = q(a, -s); const [x1, y1] = q(a + m * 0.6, -s); const [cx, cy] = q(a + m, -s + m * 0.55); const [x2, y2] = q(a + m * 1.4, -s); if (!k && !i) g.moveTo(x0, y0); g.lineTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); }
  g.closePath();
  g.fill();
  g.shadowColor = "transparent";
  g.drawImage(stamp, -s + 20, -s + 20, 2 * s - 40, 2 * s - 40);
  g.restore();
  g.textAlign = "center";
  g.fillStyle = "#2c211b";
  const fit = (text: string, size: number, weight: string, y: number, lines = 1, face = sans) => {
    let k = size;
    let rows: string[] = [];
    for (;;) {
      g.font = `${weight} ${k}px ${face}`;
      rows = [];
      let now = "";
      for (const word of text.split(/\s+/)) { const next = now ? `${now} ${word}` : word; if (now && g.measureText(next).width > pw - 150) (rows.push(now), (now = word)); else now = next; }
      rows.push(now);
      if ((rows.length <= lines && rows.every((r) => g.measureText(r).width <= pw - 150)) || k < 24) break;
      k -= 3;
    }
    rows.forEach((r, i) => g.fillText(r, W / 2, y + i * k * 1.12));
    return y + (rows.length - 1) * k * 1.12;
  };
  const y = fit(words.title, 80, "800", py + 246, 2);
  const q = 640;
  const qy = Math.max(y + 60, py + 350);
  g.save();
  g.translate(W / 2 - q / 2, qy);
  g.scale(q / shape.size, q / shape.size);
  g.fillStyle = "#2c211b";
  g.fill(new Path2D(shape.path));
  g.restore();
  fit(words.scan, 44, "700", qy + q + 86, 2);
  g.globalAlpha = 0.7;
  words.under.forEach((x, i) => fit(x, 34, "500", qy + q + 146 + i * 46));
  g.globalAlpha = 1;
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
    if (el.current) void drawCard(el.current, READY_LETTERS[at], code, JSON.parse(said)).catch(() => undefined);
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
    <Sheet open onClose={onClose} title={t("chats.plan.giftCard")} className="invite-sheet md:max-w-[440px]" layer="z-[58]">
      <div className="flex flex-col items-center gap-4 pb-6" data-gift-venue>
        {upi && <div className="w-full px-5"><Segmented id="gift-card-way" label={t("chats.plan.giftCard")} value={way} onChange={setWay} options={[{ value: "invite", label: t("chats.plan.giftSend") }, { value: "upi", label: "UPI" }]} /></div>}
        <canvas ref={el} width={W} height={H} role="img" aria-label={`${title}. ${scan}`} className="h-[min(52dvh,480px)] w-auto rounded-[14px] shadow-[0_18px_44px_rgb(0_0_0/0.4)]" />
        <div role="radiogroup" aria-label={t("chats.plan.giftReady")} className="flex w-full gap-3 overflow-x-auto px-5 py-1.5 [scrollbar-width:none]">
          {READY_LETTERS.map((e, i) => (
            <button key={e.id} type="button" role="radio" aria-checked={at === i} aria-label={`${t("chats.plan.giftReady")} ${i + 1}`} onClick={() => { haptic("light"); setAt(i); }} className={cn("size-11 shrink-0 rounded-full transition-[box-shadow,scale] active:scale-90", at === i ? "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_#fff]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]")} style={{ backgroundColor: e.paper, backgroundImage: tileUrl(e.pattern, e.print, 0.6) ?? undefined }} data-gift-card-env={i} />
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
