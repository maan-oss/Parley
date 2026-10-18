// Runs as the landing page is read, before the loading screen is painted. A visitor who has already seen the screen in
// this tab, or who has asked for less motion, gets the page without it. The screen is marked as seen when it has played,
// on a timer, so it plays again only in a new tab. It is a plain string, so the server can write it into the page.
export const INTRO_SCRIPT = `(function(){try{var d=document.documentElement;var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(reduce||sessionStorage.getItem("parley.intro")){d.dataset.intro="seen";return;}setTimeout(function(){try{sessionStorage.setItem("parley.intro","1")}catch(e){}},1900);}catch(e){}})();`;
