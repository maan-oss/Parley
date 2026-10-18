import { Clock, Download, Languages, Lock, MapPin } from "lucide-react";
import { DETAIL_TILES } from "./content";

// Each tile shows a small piece of the screen it describes, so the grid reads as the app rather than as cards.
function ScheduleMini() {
  return (
    <div className="flex w-full flex-col gap-2 text-[13.5px]">
      <div className="glass flex items-center justify-between rounded-2xl px-4 py-3">
        <span className="flex items-center gap-2 font-semibold">
          <Clock className="size-4" aria-hidden />
          Tomorrow, 09:00
        </span>
        <Lock className="size-3.5 text-muted-foreground" aria-hidden />
      </div>
      <div className="flex items-center justify-between rounded-2xl border border-[var(--glass-line)] px-4 py-3 text-muted-foreground">
        <span>Friday, 18:30</span>
        <span className="text-[12px]">Scheduled</span>
      </div>
    </div>
  );
}

function ShareMini() {
  return (
    <div className="flex w-full flex-col gap-3 text-[13.5px]">
      <div className="flex items-center justify-between font-semibold">
        <span className="flex items-center gap-2">
          <MapPin className="size-4" aria-hidden />
          Live for 15 minutes
        </span>
        <span className="tabular-nums text-muted-foreground">14:15</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
        <div className="h-full w-[62%] rounded-full bg-[var(--foreground)]" />
      </div>
      <p className="text-[12.5px] text-muted-foreground">Sharing stops on its own when the time is up.</p>
    </div>
  );
}

function TranslateMini() {
  return (
    <div className="flex w-full flex-col gap-2 text-[13.5px]">
      <p className="glass rounded-2xl px-4 py-2.5 text-muted-foreground">Bonjour, ça va ?</p>
      <p className="flex items-center gap-2 px-1 text-[12.5px] text-muted-foreground">
        <Languages className="size-3.5" aria-hidden />
        French to English
      </p>
      <p className="glass rounded-2xl px-4 py-2.5 font-semibold">Hi, how are you?</p>
    </div>
  );
}

function UnsentMini() {
  return (
    <div className="flex w-full flex-col items-end gap-2.5 text-[13.5px]">
      <p className="max-w-[88%] rounded-2xl rounded-br-md bg-[var(--bubble-out)] px-4 py-3 text-[var(--bubble-out-text)]">
        Can we move book club to the 19th?
      </p>
      <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
        <span className="size-1.5 animate-pulse rounded-full bg-[var(--foreground)]" aria-hidden />
        Waiting for a connection
      </p>
    </div>
  );
}

function CopyMini() {
  return (
    <div className="glass flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-[13.5px]">
      <span className="metal grid size-10 shrink-0 place-items-center rounded-xl">
        <Download className="size-4" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold">parley-export.zip</span>
        <span className="block text-[12.5px] text-muted-foreground">Chats, media and settings</span>
      </span>
    </div>
  );
}

function Key({ children }: { children: string }) {
  return (
    <kbd className="grid h-7 min-w-7 place-items-center rounded-lg border border-[var(--glass-line)] bg-[var(--card)] px-2 font-sans text-[12.5px] font-semibold">
      {children}
    </kbd>
  );
}

function KeysMini() {
  return (
    <div className="flex w-full flex-col gap-3 text-[13.5px]">
      <div className="flex items-center gap-1.5">
        <Key>Ctrl</Key>
        <Key>K</Key>
        <span className="ml-2 text-muted-foreground">Search</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Key>Ctrl</Key>
        <Key>Alt</Key>
        <Key>N</Key>
        <span className="ml-2 text-muted-foreground">New chat</span>
      </div>
    </div>
  );
}

const MINIS = [ScheduleMini, ShareMini, TranslateMini, UnsentMini, CopyMini, KeysMini];

// The smaller things people use every day, as a grid of tiles that each show their own piece of the app.
export function Details() {
  return (
    <section id="details" aria-labelledby="details-title" className="relative px-5 pt-20 md:pt-36">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="details-title" className="max-w-[18ch] text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
          The small things you&apos;ll use every day.
        </h2>
        {/* Phones: one tile under another, each with its own small screen. Wide screens: three across, two rows. */}
        <ul className="mt-8 flex flex-col gap-3 md:mt-12 lg:grid lg:grid-cols-3 lg:gap-4">
          {DETAIL_TILES.map((tile, i) => {
            const Mini = MINIS[i];
            return (
              <li key={tile.title}>
                <article className="glass flex h-full flex-col rounded-[26px] p-6 transition-transform duration-500 ease-out md:p-7 lg:rounded-[30px] lg:p-8 lg:hover:-translate-y-1">
                  <div className="flex h-32 items-center md:h-36 lg:h-44">
                    <Mini />
                  </div>
                  <h3 className="mt-6 text-[19px] font-semibold tracking-[-0.02em] md:text-[21px] lg:text-[22px]">{tile.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground md:text-[15.5px]">{tile.body}</p>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
