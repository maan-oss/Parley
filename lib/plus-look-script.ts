// The first paint of a page this device kept (public/sw-core.js) drawn before the Plus colours last changed: they
// are put back from a cookie before anything is drawn. A page the server draws has them already (app/layout.tsx). Only for a
// signed-in page. Kept apart from lib/plus-look.ts so the app's own code doesn't carry it.
import { DEFAULT_APP_THEME, PLUS_APP_THEMES } from "./billing-rules";

// ".colours.icon" (either may be empty; what stood before the first point is no longer used), written by lib/plus-icon.ts.
export const LOOK_COOKIE = "parley-look";

export const LOOK_SCRIPT = `(function(){try{var d=document.documentElement,a=document.querySelector('meta[name="parley-account"]'),m=/(?:^|; )${LOOK_COOKIE}=([a-z]*)\\.([a-z0-9-]*)\\.([a-z]*)(?:;|$)/.exec(document.cookie);if(!m||!a||!a.content)return;var T=${JSON.stringify(PLUS_APP_THEMES)};if(T.indexOf(m[2])>=0)d.setAttribute("data-plus-theme",m[2]);else if(m[2]==="${DEFAULT_APP_THEME}")d.removeAttribute("data-plus-theme")}catch(e){}})();`;
