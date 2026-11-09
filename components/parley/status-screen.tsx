"use client";

import Link from "next/link";
import * as motion from "motion/react-m";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { spring } from "./motion";

// A whole screen that explains where you are when it isn't where you meant to be: a page that doesn't exist,
// a chat that's gone, a screen that failed. The icon on glass, a title, a line of help, and the ways on.
// Used inside the app (beside the rail) and on its own (the 404 and error pages), so it takes its words as props.
export function StatusScreen({
  icon: Icon,
  title,
  text,
  actions,
  note,
  full = false,
  className,
}: {
  icon: LucideIcon;
  title: string;
  // A screen whose title says it all can leave the line of help out.
  text?: string;
  actions: ReactNode;
  // Small print under the buttons (an error's code).
  note?: string;
  // Fills the window on its own, rather than a pane of the app.
  full?: boolean;
  className?: string;
}) {
  // On its own it is the page's main content; inside the app it is a pane of the app's own <main>.
  const Root = full ? "main" : "section";
  return (
    <Root className={cn("flex min-h-0 flex-1 flex-col items-center justify-center px-8 py-16 text-center", full && "app-canvas min-h-dvh", className)}>
      <motion.div
        className="flex max-w-[420px] flex-col items-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
      >
        <span className="glass grid size-20 place-items-center rounded-[26px] text-muted-foreground">
          <Icon size={34} strokeWidth={1.5} aria-hidden />
        </span>
        <h1 className="mt-6 text-[24px] leading-tight font-bold tracking-[-0.02em] md:text-[26px]">{title}</h1>
        {text && <p className="mt-2 max-w-[38ch] text-[14.5px] leading-relaxed text-muted-foreground">{text}</p>}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">{actions}</div>
        {note && <p className="mt-5 text-[12px] text-muted-foreground tabular-nums">{note}</p>}
      </motion.div>
    </Root>
  );
}

const base =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium select-none transition-[transform,filter,background-color] duration-base active:scale-[0.97]";

// The buttons on it: the way on in metal, the others on glass. A link when it goes somewhere; `reload` makes it
// a full page load (from the root error page, where the app's own navigation may be what broke).
export function StatusAction({ href, onClick, primary = false, reload = false, children }: { href?: string; onClick?: () => void; primary?: boolean; reload?: boolean; children: ReactNode }) {
  const look = cn(base, primary ? "metal hover:brightness-110" : "glass hover:bg-foreground/[0.05]");
  if (href && reload) {
    return (
      <a href={href} className={look}>
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={look}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={look}>
      {children}
    </button>
  );
}
