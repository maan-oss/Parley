// The card at the top of Settings (components/parley/settings-tip.tsx) is drawn from what this browser keeps, so the page's
// own first drawing can't hold it. The height it had last time is kept with the account and the window's width it was measured
// at, and TIP_ROOM_SCRIPT, in the root layout's head, hands it to the page before anything is drawn: the list under the card
// starts where it will stay.
const KEY = "parley.tipRoom";
export const TIP_ROOM_VAR = "--tip-room";

export const TIP_ROOM_SCRIPT = `(function(){try{var v=(localStorage.getItem("${KEY}")||"").split("|"),m=document.querySelector('meta[name="parley-account"]');if(v.length===3&&m&&v[0]===m.content&&+v[1]===innerWidth&&+v[2]>0&&+v[2]<600)document.documentElement.style.setProperty("${TIP_ROOM_VAR}",+v[2]+"px")}catch(e){}})();`;

// The card is up at this height (0: there is none), for the next time the page loads.
export function keepTipRoom(account: string, height: number) {
  try {
    if (height > 0) localStorage.setItem(KEY, `${account}|${window.innerWidth}|${Math.round(height)}`);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: the list starts at the top next time, and the card isn't kept either.
  }
}
// The card is drawn (or isn't coming): the room held for it is its own again.
export const releaseTipRoom = () => document.documentElement.style.removeProperty(TIP_ROOM_VAR);
