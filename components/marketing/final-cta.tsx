import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SIGN_IN_HREF } from "./content";

// The closing panel: a café photo beside the call to action, on the white page.
export function FinalCta() {
  return (
    <section id="start" aria-labelledby="start-title" className="relative px-5 pt-20 md:pt-36">
      <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[32px] border border-[var(--glass-line)] bg-[var(--card)] md:grid-cols-2 md:rounded-[40px]">
        <div className="relative aspect-[4/3] md:aspect-auto">
          <Image
            src="/marketing/people/friends-laughing-cafe.jpg"
            alt="Friends laughing together at a café table, with coffee and pastries"
            fill
            sizes="(min-width: 1180px) 580px, 100vw"
            className="object-cover object-[50%_40%]"
          />
        </div>
        <div className="flex flex-col justify-center px-7 py-12 md:px-14 md:py-20">
          <h2 id="start-title" className="max-w-[14ch] text-[clamp(2.8rem,4.6vw,4.6rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance">
            Start with one conversation.
          </h2>
          <p className="mt-6 max-w-[30rem] text-[17px] leading-relaxed text-muted-foreground">
            Sign-up takes a minute. Keep the recovery code somewhere safe. It&apos;s the only way back in if you forget your password.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href={SIGN_IN_HREF}
              className="metal inline-flex h-13 items-center gap-2 rounded-full px-7 text-[16px] font-semibold transition-[transform,filter] duration-200 hover:brightness-110 active:scale-[0.98]"
            >
              Get started
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href={SIGN_IN_HREF}
              className="glass inline-flex h-13 items-center rounded-full px-6 text-[16px] font-semibold transition-[transform] duration-200 active:scale-[0.98]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
