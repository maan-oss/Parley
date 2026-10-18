import type { ReactNode } from "react";
import { PhoneMock } from "./phone";
import { VISUALS } from "./visuals";

// A phone frame for the screens that come from visuals.tsx. Same metal edge and corner as the chat phone.
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="metal relative h-[598px] w-[300px] rounded-[46px] p-[9px]">
      <div className="relative flex h-full flex-col gap-3 overflow-hidden rounded-[38px] bg-[var(--background)] px-3.5 pt-11 pb-4 text-[var(--foreground)]">
        {children}
      </div>
    </div>
  );
}

const screens = [
  {
    title: "Chats that stay in order",
    caption: "Folders, pins and voice notes, with their words.",
    node: <PhoneMock />,
  },
  {
    title: "Calls that ring the right people",
    caption: "Group calls for up to 16, and a link for 24 hours.",
    node: (
      <Frame>
        <div className="min-h-0 flex-1">{VISUALS.calls()}</div>
      </Frame>
    ),
  },
  {
    title: "Updates that last a day",
    caption: "Statuses in text, photo or video, with who viewed them.",
    node: (
      <Frame>
        <div className="min-h-0 flex-1">{VISUALS.status()}</div>
      </Frame>
    ),
  },
];

// Three phone screens side by side, swiped on a phone. Each sits at 80% so two are visible at once.
export function ScreenCarousel() {
  return (
    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-5 px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {screens.map((screen) => (
        <figure key={screen.title} className="m-0 flex w-[240px] shrink-0 snap-start flex-col">
          <div className="h-[478px] w-[240px]">
            <div className="origin-top-left scale-[0.8]">{screen.node}</div>
          </div>
          <figcaption className="mt-5">
            <p className="text-[16px] font-semibold tracking-[-0.01em]">{screen.title}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{screen.caption}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
