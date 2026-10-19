// What the browser was like on its last visit, so the first draw from the server already matches what the page settles
// into. Each page load writes the window's width and the reduced-motion setting into cookies (WIDTH_SCRIPT, in the root
// layout) before the app is drawn. A first visit has no cookies yet, so the server guesses from the user agent.
export const WIDTH_COOKIE = "parley-vw";
export const MOTION_COOKIE = "parley-rm";

export type ServerHint = { width: number; reduceMotion: boolean; apple: boolean };

export function serverHint(cookies: { width?: string; reduceMotion?: string }, userAgent: string | null): ServerHint {
  const ua = userAgent ?? "";
  return {
    width: widthGuess(cookies.width, ua),
    reduceMotion: cookies.reduceMotion === "1",
    apple: /Mac|iPhone|iPad/.test(ua),
  };
}

function widthGuess(cookie: string | undefined, ua: string): number {
  const saved = Number(cookie);
  if (cookie && Number.isFinite(saved) && saved >= 240 && saved <= 10000) return Math.round(saved);
  if (/iPad|Tablet/.test(ua)) return 1024;
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 390;
  return 1280;
}

// Whether a min-width query matches at a given width ("(min-width: 768px)", "(min-width: 78.75rem)"). Any other query,
// or a feature the server can't know, is false, as it was before.
export function matchesAtWidth(query: string, width: number): boolean {
  const m = /^\(min-width:\s*([\d.]+)(px|rem)\)$/.exec(query.trim());
  if (!m) return false;
  const min = Number(m[1]) * (m[2] === "rem" ? 16 : 1);
  return width >= min;
}

// Runs before the app is drawn: saves the width and motion setting of this window for the next visit.
export const WIDTH_SCRIPT = `(function(){try{var o=";path=/;max-age=31536000;samesite=lax";document.cookie="${WIDTH_COOKIE}="+window.innerWidth+o;document.cookie="${MOTION_COOKIE}="+(matchMedia("(prefers-reduced-motion: reduce)").matches?"1":"0")+o}catch(e){}})();`;
