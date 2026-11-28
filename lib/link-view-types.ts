// What the server sends the Parley browser (components/parley/link-browser.tsx) about a link: the page as Parley's safe view
// draws it, and what the link check found (lib/server/link-view.ts). Shared by both sides; no code, only shapes.
import type { LinkLevel, Signal } from "./link-check";

// A piece of a page in the safe view. Only these tags are ever drawn, by React, so nothing from the page can run: no scripts,
// no forms, no styles, no frames. A link's address and a picture's source were checked on the server.
export type ReaderTag = "p" | "h2" | "h3" | "h4" | "ul" | "ol" | "li" | "blockquote" | "pre" | "code" | "strong" | "em" | "s" | "sub" | "sup" | "mark" | "a" | "br" | "hr" | "img" | "figure" | "figcaption" | "table" | "tr" | "th" | "td" | "yt";
export type ReaderNode = string | { t: ReaderTag; c?: ReaderNode[]; href?: string; src?: string; alt?: string; w?: number; h?: number; id?: string };

// What a link turned out to be. "article": a page with words to read. "page": one the safe view can't draw (an app, a page made
// by its own code); its title and picture show with the way to open it. "image": a picture. "video": a YouTube video, played in
// YouTube's own player. "file": something to download. "error": the site didn't answer.
export type ViewKind = "article" | "page" | "image" | "video" | "file" | "error";

export type LinkCheck = {
  level: LinkLevel;
  signals: Signal[];
  // Which looks were taken: "address", "route" (where it leads), "page", "reports" (scam lists, reports, the site's age).
  done: ("address" | "route" | "page" | "reports")[];
  // The address it ends up at, after every redirect, and the hosts it passed through.
  final: string;
  hops: string[];
};

export type LinkView = {
  url: string;
  host: string;
  kind: ViewKind;
  title: string;
  site: string;
  byline: string;
  published: string | null;
  excerpt: string;
  image: string | null;
  lang: string | null;
  dir: "ltr" | "rtl" | null;
  minutes: number;
  blocks: ReaderNode[] | null;
  video: string | null;
  // The page as the website draws it, with its own code switched off (app/api/link/frame): the address of that copy, or
  // null when the page is only an empty shell its code would fill (an app), so the safe view or a card shows instead.
  frame: string | null;
  // The same copy with the site's own code running in the sandbox (its pictures, animations and videos), shown when the check
  // found nothing wrong with the page.
  frameRun: string | null;
  // The website lets itself be shown inside Parley: the Parley browser then shows the site itself, live, at `url`.
  live: boolean;
  check: LinkCheck;
};
