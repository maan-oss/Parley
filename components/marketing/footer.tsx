import Link from "next/link";
import { Logo } from "@/components/parley/logo";
import { at, FOOTER_COLUMNS, SIGN_IN_HREF } from "./content";

const linkClass = "text-[15px] text-muted-foreground transition-colors hover:text-foreground";

// The footer on every page. Section links go back to the landing page when they are used from another page.
export function Footer({ base = "" }: { base?: string }) {
  return (
    <footer className="relative mt-24 border-t border-[var(--glass-line)] px-5 pt-14 pb-10 md:mt-36">
      <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:gap-12">
        <div className="col-span-2 md:col-span-1">
          <Link href={base || "/"} className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.01em]">
            <Logo size={22} />
            Parley
          </Link>
          <p className="mt-4 max-w-[22rem] text-[15.5px] leading-relaxed text-muted-foreground">
            Messages, calls and statuses for the people you talk to every day, end-to-end encrypted.
          </p>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-[15px] font-semibold">{column.title}</p>
            <ul className="mt-4 flex flex-col gap-3">
              {column.links.map((link) => {
                const href = at(base, link.href);
                return (
                  <li key={`${column.title}-${link.label}`}>
                    {href.startsWith("#") ? (
                      <a href={href} className={linkClass}>
                        {link.label}
                      </a>
                    ) : (
                      <Link href={href} className={linkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto mt-14 flex max-w-[1180px] flex-col gap-3 border-t border-[var(--glass-line)] pt-6 text-[13.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Parley. Photos from Unsplash.</p>
        <p>
          <Link href={SIGN_IN_HREF} className="hover:text-foreground">
            Sign in
          </Link>
          <span aria-hidden> · </span>
          <a href={at(base, "#top")} className="hover:text-foreground">
            Back to top
          </a>
        </p>
      </div>
    </footer>
  );
}
