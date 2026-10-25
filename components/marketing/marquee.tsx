// A slow ticker of what the app does, between the gallery and the dark feature band. It is decoration, so it is hidden
// from screen readers, and it stops for anyone who asks for less motion.
const WORDS = ["Chats in order", "Group calls for 16", "Video messages", "Statuses that last a day", "Albums of 100 photos", "Delete for everyone", "Passkeys", "Five languages"];
const FADE = "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)";

export function Marquee() {
  return (
    <div aria-hidden className="relative overflow-hidden border-y border-[var(--glass-line)] py-7 md:py-9" style={{ WebkitMaskImage: FADE, maskImage: FADE }}>
      <div className="flex w-max animate-[marquee_60s_linear_infinite] motion-reduce:animate-none">
        {[0, 1].map((set) => (
          <div key={set} className="flex shrink-0">
            {WORDS.map((word) => (
              <span
                key={word}
                className="flex shrink-0 items-center gap-8 pr-8 text-[clamp(2rem,5.2vw,4.2rem)] leading-none font-bold tracking-[-0.05em] whitespace-nowrap text-muted-foreground/70"
              >
                {word}
                <span className="size-2.5 shrink-0 rounded-full bg-[var(--foreground)]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
