// A page loaded again in a session that has already been open (a reload, a tab the browser put to sleep and woke, the page
// reloading itself for a new build) is marked before it paints, so the splash (components/parley/boot-shell.tsx) waits a
// beat before showing its mark: the app is usually drawn by then, and coming back to Parley shows Parley, not a loading
// screen. The first open of a session shows the mark at once, taking over from the system's own launch screen.
export const BOOT_AGAIN_KEY = "parley.opened";
export const BOOT_AGAIN_SCRIPT = `(function(){try{if(sessionStorage.getItem(${JSON.stringify(BOOT_AGAIN_KEY)}))document.documentElement.setAttribute("data-boot-again","");sessionStorage.setItem(${JSON.stringify(BOOT_AGAIN_KEY)},"1")}catch(e){}})();`;
