"use client";

import { EvilAreaChart } from "./vendor/evilcharts/recharts-area-chart";
import { EvilBarChart } from "./vendor/evilcharts/recharts-bar-chart";
import type { ChartConfig } from "./vendor/evilcharts/recharts-chart";

// Sample numbers only. They show how a week and a folder count might read; they come from no account.
const week = [
  { day: "Mon", sent: 42, received: 37 },
  { day: "Tue", sent: 58, received: 49 },
  { day: "Wed", sent: 51, received: 60 },
  { day: "Thu", sent: 74, received: 68 },
  { day: "Fri", sent: 63, received: 71 },
  { day: "Sat", sent: 88, received: 64 },
  { day: "Sun", sent: 70, received: 91 },
];

const folders = [
  { folder: "Family", chats: 4 },
  { folder: "Work", chats: 9 },
  { folder: "Friends", chats: 6 },
  { folder: "Street", chats: 3 },
];

const weekConfig = {
  sent: { label: "Sent", colors: { light: ["#1f1d1a"], dark: ["#1f1d1a"] } },
  received: { label: "Received", colors: { light: ["#8c8c93"], dark: ["#8c8c93"] } },
} satisfies ChartConfig;

const folderConfig = {
  chats: { label: "Chats", colors: { light: ["#1f1d1a"], dark: ["#1f1d1a"] } },
} satisfies ChartConfig;

export function Insights() {
  return (
    <section id="insights" aria-labelledby="insights-title" className="relative px-5 pt-20 md:pt-36">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="insights-title" className="max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.03] font-bold tracking-[-0.045em] text-balance">
            Activity, at a glance.
          </h2>
          <p className="max-w-[24rem] text-[15.5px] leading-relaxed text-muted-foreground">
            Sample numbers, to show how a week of chats might read. They don&apos;t come from any account.
          </p>
        </div>

        <div className="mt-12 grid gap-3 lg:grid-cols-[1.45fr_1fr]">
          <figure className="glass rounded-[28px] p-6 md:p-7">
            <figcaption className="flex items-baseline justify-between gap-4">
              <span className="text-[17px] font-semibold tracking-[-0.02em]">Messages this week</span>
              <span className="text-[12.5px] text-muted-foreground">Sample data</span>
            </figcaption>
            <div className="mt-6 h-[280px] w-full">
              <EvilAreaChart config={weekConfig} data={week} xDataKey="day" className="h-full w-full">
                <EvilAreaChart.Grid />
                <EvilAreaChart.XAxis dataKey="day" />
                <EvilAreaChart.YAxis />
                <EvilAreaChart.Area dataKey="sent" variant="gradient" strokeVariant="solid" curveType="monotoneX" />
                <EvilAreaChart.Area dataKey="received" variant="lines" strokeVariant="dashed" curveType="monotoneX" />
                <EvilAreaChart.Tooltip variant="frosted-glass" roundness="lg" />
                <EvilAreaChart.Legend variant="circle" align="left" verticalAlign="top" />
              </EvilAreaChart>
            </div>
          </figure>

          <figure className="glass rounded-[28px] p-6 md:p-7">
            <figcaption className="flex items-baseline justify-between gap-4">
              <span className="text-[17px] font-semibold tracking-[-0.02em]">Chats per folder</span>
              <span className="text-[12.5px] text-muted-foreground">Sample data</span>
            </figcaption>
            <div className="mt-6 h-[280px] w-full">
              <EvilBarChart config={folderConfig} data={folders} xDataKey="folder" className="h-full w-full">
                <EvilBarChart.Grid />
                <EvilBarChart.XAxis dataKey="folder" />
                <EvilBarChart.YAxis />
                <EvilBarChart.Bar dataKey="chats" variant="gradient" radius={8} />
                <EvilBarChart.Tooltip variant="frosted-glass" roundness="lg" />
              </EvilBarChart>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
