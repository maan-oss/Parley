// What the browser was like on its last visit, so the first draw from the server already matches what the page settles
// into. Each page load writes the window's width and the reduced-motion setting into cookies (WIDTH_SCRIPT, in the root
// layout) before the app is drawn. A first visit has no cookies yet, so the server guesses from the user agent.
export const WIDTH_COOKIE = "parley-vw";
export const MOTION_COOKIE = "parley-rm";
// How many passkeys and devices the account page listed last time, and whether two-step sign-in was on. The account page
// keeps room for those rows while they load, so nothing below the first screen jumps when its data arrives.
export const ROWS_COOKIE = "parley-rows";

export type AccountRows = { passkeys: number; devices: number; twoStep: boolean };
export type ServerHint = { width: number; reduceMotion: boolean; apple: boolean; rows: AccountRows };

export function serverHint(cookies: { width?: string; reduceMotion?: string; rows?: string }, userAgent: string | null): ServerHint {
  const ua = userAgent ?? "";
  return {
    width: widthGuess(cookies.width, ua),
    reduceMotion: cookies.reduceMotion === "1",
    apple: /Mac|iPhone|iPad/.test(ua),
    rows: accountRows(cookies.rows),
  };
}

// A first visit has no saved rows: one device (the one in use), no passkeys, two-step off. Those are the usual values.
export const DEFAULT_ROWS: AccountRows = { passkeys: 0, devices: 1, twoStep: false };

export function accountRows(value: string | undefined): AccountRows {
  const m = /^p(\d{1,2})d(\d{1,2})s([01])$/.exec(value ?? "");
  if (!m) return DEFAULT_ROWS;
  return { passkeys: Math.min(20, Number(m[1])), devices: Math.min(20, Math.max(1, Number(m[2]))), twoStep: m[3] === "1" };
}

// Saves the rows the account page just listed, for its next visit. Only the part given changes. Browser-side only.
export function rememberAccountRows(patch: Partial<AccountRows>): void {
  if (typeof document === "undefined") return;
  try {
    const current = accountRows(readCookie(ROWS_COOKIE));
    const next = { ...current, ...patch };
    const value = `p${next.passkeys}d${next.devices}s${next.twoStep ? 1 : 0}`;
    if (value !== `p${current.passkeys}d${current.devices}s${current.twoStep ? 1 : 0}`) {
      document.cookie = `${ROWS_COOKIE}=${value};path=/;max-age=31536000;samesite=lax`;
    }
  } catch {
    // Without the cookie the next visit reserves the usual rows; nothing else depends on it.
  }
}

function readCookie(name: string): string | undefined {
  return document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
}

function widthGuess(cookie: string | undefined, ua: string): number {
  const saved = Number(cookie);
  if (cookie && Number.isFinite(saved) && saved >= 240 && saved <= 10000) return Math.round(saved);
  if (/iPad|Tablet/.test(ua)) return 1024;
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 390;
  return 1280;
}

// The windows that show the chat list beside the open chat: the same query as the `split` variant in globals.css. Wide
// enough for two panes (900px), or a tall window of an iPad or an unfolded iPhone (744px and up, 600px tall and up), so a
// phone turned sideways keeps its one pane.
export const SPLIT_QUERY = "(min-width: 56.25rem), (min-width: 46.5rem) and (min-height: 37.5rem)";

// Whether a media query matches at a given width, for the server's first render: min-width parts, joined by "and", and
// comma-separated alternatives ("(min-width: 768px)", SPLIT_QUERY). A height rule can't be known from the width hint, so it
// is taken as met; the client corrects after hydration. Any other query, or a feature the server can't know, is false.
export function matchesAtWidth(query: string, width: number): boolean {
  return query.split(",").some((alt) =>
    alt.split(" and ").every((cond) => {
      const m = /^\s*\(min-width:\s*([\d.]+)(px|rem)\)\s*$/.exec(cond);
      if (m) return width >= Number(m[1]) * (m[2] === "rem" ? 16 : 1);
      return /^\s*\(min-height:\s*[\d.]+(px|rem)\)\s*$/.test(cond);
    }),
  );
}

// Runs before the app is drawn: saves the width and motion setting of this window for the next visit.
export const WIDTH_SCRIPT = `(function(){try{var o=";path=/;max-age=31536000;samesite=lax";document.cookie="${WIDTH_COOKIE}="+window.innerWidth+o;document.cookie="${MOTION_COOKIE}="+(matchMedia("(prefers-reduced-motion: reduce)").matches?"1":"0")+o}catch(e){}})();`;
