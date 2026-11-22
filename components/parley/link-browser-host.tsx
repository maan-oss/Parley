"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { usePagePane } from "./page-pane";
import { useIsSplit } from "./ui";

// The Parley browser over any screen that isn't the chats (link-browser.tsx): a panel on a computer, the whole screen on a
// phone. The chat screen holds its own, beside the chat (ChatsFrame), and is asked first. The browser's code loads with the
// first link.
const LinkBrowser = dynamic(() => import("./link-browser").then((m) => m.LinkBrowser), { ssr: false });

export function LinkBrowserHost() {
  const pane = usePagePane(0);
  const split = useIsSplit();
  const pathname = usePathname();
  const { gone } = pane;
  // Another screen takes the browser with it.
  useEffect(() => {
    gone();
  }, [pathname, gone]);
  if (!pane.page) return null;
  return <LinkBrowser key={pane.page.key} url={pane.page.url} closing={pane.page.closing} mode={split ? "panel" : "full"} onClose={pane.close} onGone={gone} />;
}
