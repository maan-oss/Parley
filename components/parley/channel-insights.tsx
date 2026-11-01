"use client";

import { useEffect, useState } from "react";
import * as motion from "motion/react-m";
import { BarChart3, Eye, Image as ImageIcon, TrendingDown, TrendingUp } from "lucide-react";
import { channelInsights } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { cn } from "@/lib/cn";
import type { ChannelInsights } from "@/lib/channel";
import { useI18n } from "./i18n";
import { Loading, Segmented, Sheet, spring, useReduceMotion } from "./ui";

const DAY = 86_400_000;
type Span = "week" | "month";

// How the channel is doing, for its owner and admins: followers now and how that moved, views, reactions and comments over
// the last 7 or 30 days, views on each of the last 30 days, and the most seen recent posts. Counted by the server as things
// happen (lib/server/channels.ts insightsFor), so it opens at once on any channel.
export function InsightsSheet({ open, channelId, onClose }: { open: boolean; channelId: string; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.insights.title")}>
      <InsightsBody channelId={channelId} />
    </Sheet>
  );
}

function InsightsBody({ channelId }: { channelId: string }) {
  const { t, format, errorText } = useI18n();
  const [data, setData] = useState<ChannelInsights | null>(null);
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  const [span, setSpan] = useState<Span>("week");

  useEffect(() => {
    let live = true;
    void answered(() => channelInsights(channelId)).then((res) => {
      if (!live) return;
      if (res.ok) setData(res.insights);
      else setError(res);
    });
    return () => {
      live = false;
    };
  }, [channelId]);

  if (error) {
    return (
      <p role="alert" className="px-6 pt-2 pb-10 text-center text-[14.5px] text-muted-foreground">
        {errorText(error)}
      </p>
    );
  }
  if (!data) return <Loading className="py-16" />;

  const change = data.change[span];
  const signed = change > 0 ? `+${format.number(change)}` : format.number(change);
  const within = span === "week" ? t("channels.insights.lastWeek") : t("channels.insights.lastMonth");
  const tiles = [
    { key: "views", label: t("channels.insights.views"), value: data.views[span] },
    { key: "reactions", label: t("channels.insights.reactions"), value: data.reactions[span] },
    { key: "comments", label: t("channels.insights.comments"), value: data.comments[span] },
  ];

  return (
    <div className="flex flex-col gap-4 px-5 pb-6" data-insights>
      <Segmented
        id="channel-insights-span"
        label={t("channels.insights.span")}
        value={span}
        onChange={setSpan}
        options={[
          { value: "week", label: t("channels.insights.week") },
          { value: "month", label: t("channels.insights.month") },
        ]}
      />

      {/* The headline: followers now, and how many more (or fewer) than at the start of the days chosen. */}
      <section className="glass rounded-[24px] p-5" aria-labelledby="insights-followers" data-insights-followers>
        <p id="insights-followers" className="text-[13px] font-medium text-muted-foreground">
          {t("channels.insights.followers")}
        </p>
        <p className="mt-0.5 text-[34px] leading-tight font-bold tracking-[-0.02em] tabular-nums">{format.number(data.followers)}</p>
        <p className={cn("mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium", change === 0 ? "bg-foreground/[0.06] text-muted-foreground" : "bg-foreground/[0.08] text-foreground")}>
          {change < 0 ? <TrendingDown size={14} aria-hidden /> : <TrendingUp size={14} aria-hidden />}
          <span>{t(span === "week" ? "channels.insights.changeWeek" : "channels.insights.changeMonth", { change: signed })}</span>
        </p>
      </section>

      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((tile) => (
          <section key={tile.key} className="glass rounded-[20px] px-3.5 py-3" data-insights-tile={tile.key}>
            <p className="truncate text-[12px] font-medium text-muted-foreground">{tile.label}</p>
            <p className="mt-0.5 text-[22px] leading-tight font-bold tracking-[-0.01em] tabular-nums">{format.number(tile.value)}</p>
            <p className="truncate text-[11.5px] text-muted-foreground">{within}</p>
          </section>
        ))}
      </div>

      <DailyViews daily={data.daily} span={span} />

      <section aria-labelledby="insights-top">
        <h3 id="insights-top" className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">
          {t("channels.insights.top")}
        </h3>
        {data.top.length === 0 ? (
          <p className="glass rounded-[20px] px-4 py-5 text-center text-[14px] text-muted-foreground">{t("channels.insights.noPosts")}</p>
        ) : (
          <ol className="glass inset-rows overflow-hidden rounded-[22px]">
            {data.top.map((p, i) => (
              <li key={p.id} className="flex min-h-[60px] items-center gap-3 px-4 py-2.5" data-insights-top>
                <span className="w-4 shrink-0 text-center text-[13px] font-semibold text-muted-foreground tabular-nums">{format.number(i + 1)}</span>
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="flex items-center gap-1.5 truncate text-[14.5px] font-medium">
                    {!p.body && p.poll && <BarChart3 size={14} aria-hidden className="shrink-0 text-muted-foreground" />}
                    {!p.body && !p.poll && p.picture && <ImageIcon size={14} aria-hidden className="shrink-0 text-muted-foreground" />}
                    <span className="truncate">{p.body.split("\n")[0] || p.poll || t("channels.picture")}</span>
                  </span>
                  <time dateTime={new Date(p.at).toISOString()} suppressHydrationWarning className="block text-[12.5px] text-muted-foreground">
                    {format.listTime(p.at)}
                  </time>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold tabular-nums" aria-label={t("channels.post.views", { count: p.views })}>
                  <Eye size={14} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />
                  {format.number(p.views)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="px-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("channels.insights.note")}</p>
    </div>
  );
}

// Views on each of the last 30 days as thin bars from a shared baseline, today on the end side. The days outside the span
// chosen fade back. Pointing at (or touching) a bar names its day and count above the chart; the same numbers are in a
// table for screen readers.
function DailyViews({ daily, span }: { daily: number[]; span: Span }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const [at, setAt] = useState<number | null>(null);
  const [today] = useState(() => new Date().setHours(12, 0, 0, 0));
  const max = Math.max(1, ...daily);
  const dayOf = (i: number) => today - (daily.length - 1 - i) * DAY;
  const inSpan = (i: number) => span === "month" || i >= daily.length - 7;
  const total = daily.reduce((n, v, i) => n + (inSpan(i) ? v : 0), 0);
  return (
    <section className="glass rounded-[24px] px-4 pt-4 pb-3.5" aria-labelledby="insights-daily">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="insights-daily" className="text-[13px] font-medium text-muted-foreground">
          {t("channels.insights.daily")}
        </h3>
        <p aria-live="polite" suppressHydrationWarning className="truncate text-[12.5px] font-semibold tabular-nums">
          {at !== null ? t("channels.insights.dayViews", { day: format.date(dayOf(at)), count: daily[at] }) : t("channels.insights.spanViews", { count: total })}
        </p>
      </div>
      <div aria-hidden className="mt-3 flex h-24 items-end gap-[2px]" onPointerLeave={() => setAt(null)}>
        {daily.map((v, i) => (
          <span
            key={i}
            onPointerEnter={() => setAt(i)}
            onPointerDown={() => setAt(i)}
            className="relative flex h-full min-w-0 flex-1 items-end"
          >
            <motion.span
              className={cn(
                "block w-full origin-bottom rounded-t-[4px] transition-opacity duration-200",
                v > 0 ? "bg-foreground" : "bg-foreground/15",
                inSpan(i) ? (at === null || at === i ? "opacity-85" : "opacity-40") : "opacity-20",
              )}
              style={{ height: v > 0 ? `max(3px, ${(v / max) * 100}%)` : "2px" }}
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={reduce ? { duration: 0 } : { ...spring, delay: i * 0.008 }}
            />
          </span>
        ))}
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between text-[11px] text-muted-foreground tabular-nums" suppressHydrationWarning>
        <span>{format.date(dayOf(0))}</span>
        <span>{t("channels.insights.today")}</span>
      </div>
      <table className="sr-only">
        <caption>{t("channels.insights.daily")}</caption>
        <tbody>
          {daily.map((v, i) => (
            <tr key={i}>
              <th scope="row" suppressHydrationWarning>
                {format.date(dayOf(i))}
              </th>
              <td>{format.number(v)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
