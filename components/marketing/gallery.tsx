"use client";

import { useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/cn";

interface Shot {
  file: string;
  alt: string;
  caption: string;
  // Where the photo sits in the bento grid on a wide screen, and its shape there. The phone strip is always 4:5.
  span: string;
  shape: string;
  pos: string;
}

// Stock photos from Unsplash, chosen for the kinds of conversation Parley is built around. The people in them are not
// Parley users, so each photo is labelled as a stock photo when it opens.
const SHOTS: Shot[] = [
  { file: "cafe-phone-group.jpg", alt: "Four friends at a café table, leaning in over one phone", caption: "Group chats, at one table", span: "lg:col-span-4", shape: "lg:aspect-[16/10]", pos: "object-[50%_40%]" },
  { file: "man-talking-phone.jpg", alt: "A young man laughing on a phone call, one hand near his ear", caption: "A call from a friend", span: "lg:col-span-2", shape: "lg:aspect-[4/5]", pos: "object-[50%_30%]" },
  { file: "elderly-couple-wave-phone.jpg", alt: "An older couple waving at a phone screen on their sofa", caption: "Video calls with family", span: "lg:col-span-2", shape: "lg:aspect-[4/5]", pos: "object-[60%_50%]" },
  { file: "team-laptop-office.jpg", alt: "Four colleagues gathered around a laptop in a bright office", caption: "A team, around one screen", span: "lg:col-span-4", shape: "lg:aspect-[16/10]", pos: "object-[50%_40%]" },
  { file: "friends-pizza-cafe.jpg", alt: "Four friends talking across a table with a pizza between them", caption: "Plans, made together", span: "lg:col-span-3", shape: "lg:aspect-[4/3]", pos: "object-[50%_50%]" },
  { file: "woman-stripe-phone.jpg", alt: "A woman checking her phone on a city street", caption: "Messages on the move", span: "lg:col-span-3", shape: "lg:aspect-[4/3]", pos: "object-[50%_30%]" },
];

const control =
  "inline-flex size-11 items-center justify-center rounded-full bg-[rgb(15_15_20/0.06)] text-[var(--foreground)] transition-colors hover:bg-[rgb(15_15_20/0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

function Tile({ shot, index, onOpen, className }: { shot: Shot; index: number; onOpen: (i: number) => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`Open the photo: ${shot.caption}`}
      className={cn(
        "group relative block w-full overflow-hidden rounded-[28px] text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)]",
        className,
      )}
    >
      <Image
        src={`/marketing/people/${shot.file}`}
        alt={shot.alt}
        fill
        sizes="(min-width: 1024px) 50vw, 80vw"
        className={cn(
          "object-cover motion-safe:transition-transform motion-safe:duration-[900ms] motion-safe:ease-out motion-safe:group-hover:scale-[1.04]",
          shot.pos,
        )}
      />
      <span className="glass absolute bottom-4 left-4 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold">{shot.caption}</span>
    </button>
  );
}

// Photos of groups and families. A bento grid on a wide screen; a strip to swipe on a phone. Each photo opens full size
// in a dialog, where the arrow keys and the buttons move between them.
export function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : SHOTS[index];
  const step = (by: number) => setIndex((i) => (i === null ? null : (i + by + SHOTS.length) % SHOTS.length));

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="relative pt-20 md:pt-36">
      <div className="mx-auto max-w-[1180px] px-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="gallery-title" className="max-w-[18ch] text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
            Groups, families and the people you work with.
          </h2>
          <p className="max-w-[26rem] text-[15.5px] leading-relaxed text-muted-foreground lg:text-[16px]">
            Stock photos, chosen for the conversations Parley is built around. The people in them are not Parley users.
          </p>
        </div>
      </div>

      {/* Phones: a strip to swipe through, edge to edge. */}
      <ul className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-5 px-5 pb-2 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        {SHOTS.map((shot, i) => (
          <li key={shot.file} className="w-[78vw] max-w-[360px] shrink-0 snap-start">
            <Tile shot={shot} index={i} onOpen={setIndex} className="aspect-[4/5]" />
          </li>
        ))}
      </ul>

      {/* Wide screens: a bento grid, with the wide photos and the tall ones interleaved. */}
      <ul className="mx-auto mt-12 hidden max-w-[1180px] grid-cols-6 gap-4 px-5 lg:grid">
        {SHOTS.map((shot, i) => (
          <li key={shot.file} className={shot.span}>
            <Tile shot={shot} index={i} onOpen={setIndex} className={cn("aspect-[4/5]", shot.shape)} />
          </li>
        ))}
      </ul>

      <Dialog.Root open={current !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-[rgb(255_255_255/0.86)] backdrop-blur-[4px] data-[state=open]:animate-[fade-in_220ms_ease-out]" />
          {current ? (
            <Dialog.Content
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") step(1);
                if (event.key === "ArrowLeft") step(-1);
              }}
              className="fixed inset-x-3 top-1/2 z-[61] mx-auto flex max-w-[980px] -translate-y-1/2 flex-col gap-4 focus:outline-none md:inset-x-6"
            >
              <Dialog.Title className="sr-only">{current.caption}</Dialog.Title>
              <Dialog.Description className="sr-only">{current.alt}. A stock photo. Use the arrow keys to move between photos.</Dialog.Description>

              <div className="flex items-center justify-between gap-4 text-[var(--foreground)]">
                <p className="text-[13.5px] opacity-75">Stock photo · {(index ?? 0) + 1} of {SHOTS.length}</p>
                <Dialog.Close className={control} aria-label="Close photo">
                  <X className="size-5" aria-hidden />
                </Dialog.Close>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] bg-[var(--muted)] md:aspect-[16/10]">
                <Image src={`/marketing/people/${current.file}`} alt={current.alt} fill sizes="(min-width: 1024px) 980px, 100vw" className="object-contain" />
              </div>

              <div className="flex items-center justify-between gap-4 text-[var(--foreground)]">
                <p className="text-[17px] font-semibold tracking-[-0.01em]">{current.caption}</p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={control}>
                    <ChevronLeft className="size-5" aria-hidden />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className={control}>
                    <ChevronRight className="size-5" aria-hidden />
                  </button>
                </div>
              </div>
            </Dialog.Content>
          ) : null}
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
