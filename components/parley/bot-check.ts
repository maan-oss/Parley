"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { botCheckSiteKey } from "@/app/actions";

// The bot check (Cloudflare Turnstile) on signing up, signing in, account recovery and joining a call as a guest. It runs
// only when the server has it set up (botCheckSiteKey), and nobody sees it unless Cloudflare wants them to tick it: most
// people pass without a sign of it, and the box shows only for the few Cloudflare isn't sure about, and only until they
// have ticked it (a passed box that stays, saying "Success!", is noise on the screen).

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
// How long sending waits for a check that hasn't finished yet. Cloudflare usually answers within a second or two.
const WAIT_MS = 8000;

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

function turnstileApi(): TurnstileApi | undefined {
  return (window as unknown as { turnstile?: TurnstileApi }).turnstile;
}

function loadTurnstile(): Promise<void> {
  return new Promise((resolve) => {
    if (turnstileApi()) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => resolve(), { once: true });
  });
}

export type BotCheck = {
  // The ref callback for the element the check is drawn into. Render that element only when `on` is true, and keep it
  // closed (no height, cut off) unless `asking`: Cloudflare leaves its passed box up.
  setBox: (el: HTMLDivElement | null) => void;
  // Whether the check is set up on this server, so the element is there at all.
  on: boolean;
  // Whether Cloudflare is asking this person to tick the box, so the space around it is shown.
  asking: boolean;
  // The token for the next try, waiting for a check still running. Undefined when the check is off or never finished.
  token: () => Promise<string | undefined>;
  // A token works once: after a refused try, the check starts again for the next.
  reset: () => void;
};

// `action` names the form ("signup", "signin"): the server refuses a token made for another one (lib/server/turnstile.ts).
export function useBotCheck(enabled = true, action?: string): BotCheck {
  const [siteKey, setSiteKey] = useState<string | null>(null);
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [asking, setAsking] = useState(false);
  const token = useRef<string | undefined>(undefined);
  const widget = useRef<string | undefined>(undefined);
  // Sends waiting for a token, answered when Cloudflare gives one.
  const waiting = useRef<((value: string | undefined) => void)[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    botCheckSiteKey().then((key) => { if (live) setSiteKey(key); }).catch(() => {});
    return () => { live = false; };
  }, [enabled]);

  // Drawn whenever its element is on screen, and taken down when the element goes, so it can be drawn again.
  useEffect(() => {
    if (!siteKey || !box) return;
    let cancelled = false;
    const draw = () => {
      const api = turnstileApi();
      if (cancelled || !api || widget.current) return;
      const root = document.documentElement;
      widget.current = api.render(box, {
        sitekey: siteKey,
        appearance: "interaction-only",
        ...(action ? { action } : {}),
        size: "flexible",
        theme: root.classList.contains("dark") ? "dark" : "light",
        language: root.lang || "auto",
        callback: (value: string) => {
          token.current = value;
          for (const answer of waiting.current.splice(0)) answer(value);
          setAsking(false);
        },
        "expired-callback": () => { token.current = undefined; },
        "error-callback": () => { token.current = undefined; },
        "before-interactive-callback": () => setAsking(true),
        "after-interactive-callback": () => setAsking(false),
      });
    };
    if (turnstileApi()) draw();
    else void loadTurnstile().then(draw);
    return () => {
      cancelled = true;
      const api = turnstileApi();
      if (api && widget.current) api.remove(widget.current);
      widget.current = undefined;
      token.current = undefined;
      setAsking(false);
    };
  }, [siteKey, box, action]);

  const getToken = useCallback(async () => {
    if (!siteKey) return undefined;
    // Waits too while Cloudflare's script is still loading, so a quick first try isn't refused for it.
    if (token.current) return token.current;
    return new Promise<string | undefined>((resolve) => {
      const answer = (value: string | undefined) => { window.clearTimeout(timer); resolve(value); };
      const timer = window.setTimeout(() => {
        waiting.current = waiting.current.filter((w) => w !== answer);
        resolve(undefined);
      }, WAIT_MS);
      waiting.current.push(answer);
    });
  }, [siteKey]);

  const reset = useCallback(() => {
    token.current = undefined;
    const api = turnstileApi();
    if (api && widget.current) api.reset(widget.current);
  }, []);

  return { setBox, on: !!siteKey && enabled, asking, token: getToken, reset };
}
