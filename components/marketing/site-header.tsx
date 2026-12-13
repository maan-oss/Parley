"use client";

import Link from "next/link";
import { lazyPart } from "@/components/parley/lazy";
import { useCallback, useState, useSyncExternalStore } from "react";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ChevronDown, Download, Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/parley/logo";
import { cn } from "@/lib/cn";
import { at, FEATURE_MENU, NAV_LINKS, NAV_MORE, SIGN_IN_HREF } from "./content";
import { useSearchShortcut } from "./search-shortcut";

// The search dialog and its command list load the first time search is used, so a page opens with the header alone.
// Hovering or focusing the search button starts the load early, so the dialog is ready when it is clicked.
const loadSearch = () => import("./site-search");
const SiteSearch = lazyPart(() => loadSearch().then((m) => m.SiteSearch));

const navLink =
  "inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-[14.5px] font-medium text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";
const ghost = "inline-flex h-9 items-center rounded-full px-3.5 text-[14.5px] font-medium text-foreground/80 transition-colors hover:text-foreground";
const primary = "metal inline-flex h-10 items-center gap-1.5 rounded-full px-4.5 text-[14.5px] font-semibold transition-[transform,filter] duration-200 hover:brightness-110 active:scale-[0.98]";
const menuSurface = "glass-strong z-[70] rounded-2xl p-1.5 shadow-[0_24px_60px_-24px_rgb(0_0_0/0.35)]";
const menuItem =
  "flex cursor-pointer items-center rounded-xl px-3 py-2.5 text-[14.5px] outline-none transition-colors data-[highlighted]:bg-[var(--muted)]";

// The header on every page. On pages other than the landing page, section links go back to it ("/#features").
export function SiteHeader({ base = "" }: { base?: string }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchUsed, setSearchUsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleSearch = useCallback(() => {
    setSearchUsed(true);
    setSearchOpen((open) => !open);
  }, []);
  const openSearch = useCallback(() => {
    setSearchUsed(true);
    setSearchOpen(true);
  }, []);
  const preloadSearch = useCallback(() => {
    void loadSearch();
  }, []);
  const mac = useSyncExternalStore(() => () => {}, () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), () => false);
  useSearchShortcut(toggleSearch, openSearch);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      <NavigationMenu.Root delayDuration={120} skipDelayDuration={300} className="mx-auto max-w-[1180px]">
        <div className="glass-strong flex h-14 items-center gap-2 rounded-full pr-2 pl-4 md:gap-4">
          <Link href={base || "/"} className="flex shrink-0 items-center gap-2 rounded-full pr-1 text-[17px] font-semibold tracking-[-0.01em]">
            <Logo size={20} />
            <span>Parley</span>
          </Link>

          <NavigationMenu.List className="hidden items-center gap-1 md:flex">
            <NavigationMenu.Item>
              <NavigationMenu.Trigger className={cn(navLink, "group data-[state=open]:text-foreground")}>
                Features
                <ChevronDown className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="w-full data-[motion=from-end]:animate-[fade-in_200ms_ease-out] data-[motion=to-end]:animate-[fade-out_160ms_ease-in] md:absolute md:top-0 md:left-0 md:w-full">
                <div className="grid w-[min(900px,calc(100vw-24px))] grid-cols-4 gap-2 p-3">
                  {FEATURE_MENU.map((group) => (
                    <div key={group.title} className="flex flex-col gap-0.5">
                      <p className="px-3 pt-1.5 pb-2 text-[13px] font-medium text-muted-foreground">{group.title}</p>
                      {group.links.map((link) => (
                        <NavigationMenu.Link key={link.label} asChild>
                          <a href={at(base, link.href)} className="block rounded-2xl px-3 py-2.5 transition-colors hover:bg-[var(--muted)] focus-visible:bg-[var(--muted)] focus-visible:outline-none">
                            <span className="block text-[15px] font-semibold">{link.label}</span>
                            <span className="mt-0.5 block text-[13.5px] leading-snug text-muted-foreground">{link.note}</span>
                          </a>
                        </NavigationMenu.Link>
                      ))}
                    </div>
                  ))}
                </div>
                <a
                  href={at(base, "/features")}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors hover:bg-[var(--muted)] focus-visible:bg-[var(--muted)] focus-visible:outline-none"
                >
                  Every part of Parley
                  <ArrowRight className="size-4" aria-hidden />
                </a>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
            {NAV_LINKS.slice(1).map((link) => (
              <NavigationMenu.Item key={link.href}>
                <NavigationMenu.Link href={at(base, link.href)} className={navLink}>
                  {link.label}
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            ))}
          </NavigationMenu.List>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={openSearch}
              onPointerEnter={preloadSearch}
              onFocus={preloadSearch}
              aria-label="Search this page"
              className="glass-strong inline-flex h-9 items-center gap-2 rounded-full pr-2 pl-3 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
            >
              <Search className="size-4" aria-hidden />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded-md border border-[var(--glass-line)] px-1.5 text-[12px] lg:inline">{mac ? "⌘K" : "Ctrl K"}</kbd>
            </button>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger className={cn(ghost, "hidden gap-1.5 lg:inline-flex")}>
                <Download className="size-4" aria-hidden />
                Get the app
                <ChevronDown className="size-4" aria-hidden />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={10} className={cn(menuSurface, "w-64")}>
                  <DropdownMenu.Item asChild>
                    <Link href={SIGN_IN_HREF} className={menuItem}>
                      <span>
                        <span className="block font-semibold">Use in your browser</span>
                        <span className="block text-[13px] text-muted-foreground">Nothing to install.</span>
                      </span>
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <a href={at(base, "/get")} className={menuItem}>
                      <span>
                        <span className="block font-semibold">Add to home screen</span>
                        <span className="block text-[13px] text-muted-foreground">iPhone, Android and desktop steps.</span>
                      </span>
                    </a>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1 h-px bg-[var(--glass-line)]" />
                  <DropdownMenu.Item asChild>
                    <a href={at(base, "/get")} className={menuItem}>
                      <span>
                        <span className="block font-semibold">Android app</span>
                        <span className="block text-[13px] text-muted-foreground">Built from this code. Not in a store yet.</span>
                      </span>
                    </a>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <Link href={SIGN_IN_HREF} className={cn(ghost, "hidden sm:inline-flex")}>
              Sign in
            </Link>
            <Link href={SIGN_IN_HREF} className={cn(primary, "ml-1 hidden sm:inline-flex")}>
              Get started
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open the menu"
              aria-expanded={menuOpen}
              className="ml-1 inline-flex size-9 items-center justify-center rounded-full md:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        <NavigationMenu.Viewport className="glass-strong absolute top-full left-1/2 mt-3 hidden h-[var(--radix-navigation-menu-viewport-height)] w-[min(900px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-3xl transition-[height] duration-200 ease-out md:block" />
      </NavigationMenu.Root>

      {searchUsed && <SiteSearch open={searchOpen} onOpenChange={setSearchOpen} base={base} />}

      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Dialog.Portal>
          <Dialog.Content className="fixed inset-0 z-[61] flex flex-col overflow-y-auto bg-[var(--background)] px-5 pt-4 pb-8 focus:outline-none">
            <div className="flex items-center justify-between pb-2 pl-2">
              <span className="flex items-center gap-2 text-[17px] font-semibold">
                <Logo size={20} />
                Parley
              </span>
              <Dialog.Close className="inline-flex size-10 items-center justify-center rounded-full" aria-label="Close the menu">
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <Dialog.Description className="sr-only">Go to a part of this page, or sign in.</Dialog.Description>
            <nav aria-label="Page sections" className="mt-8 flex flex-col">
              {NAV_LINKS.map((link) => (
                <Dialog.Close asChild key={link.href}>
                  <a href={at(base, link.href)} className="border-b border-[var(--glass-line)] py-5 text-[36px] leading-none font-bold tracking-[-0.04em]">
                    {link.label}
                  </a>
                </Dialog.Close>
              ))}
              <div className="mt-6 flex flex-wrap gap-2">
                {NAV_MORE.map((link) => (
                  <Dialog.Close asChild key={link.href}>
                    <a href={at(base, link.href)} className="glass inline-flex h-11 items-center rounded-full px-5 text-[15px] font-semibold">
                      {link.label}
                    </a>
                  </Dialog.Close>
                ))}
              </div>
            </nav>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-10">
              <Link href={SIGN_IN_HREF} className="glass inline-flex h-12 items-center justify-center rounded-full text-[15px] font-semibold">
                Sign in
              </Link>
              <Link href={SIGN_IN_HREF} className={cn(primary, "h-12 justify-center text-[15px]")}>
                Get started
              </Link>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  );
}
