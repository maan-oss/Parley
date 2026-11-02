// The script (app/(app)/layout.tsx puts it in the page) that starts reading this device's copy (lib/device-store.ts) before
// the app's code has loaded. Only the server needs this text, so it is kept apart from the store the app loads.
import { DB, VERSION } from "./device-store";
import { SPACE_SCRIPT } from "./account-space";

// Read by the page before its code has loaded, so the copy is ready by the time React draws: every meta record and every
// tail, as loadDeviceCopy expects them. Kept small and old-fashioned, since it runs before anything else. The database is the
// page's account's own (SPACE_SCRIPT gives its name's suffix, lib/account-space.ts).
export const DEVICE_COPY_SCRIPT = `(function(){try{if(!window.indexedDB)return;window.__parleyCopy=new Promise(function(res0){var said=0;function res(v){if(said)return;said=1;window.__parleyCopyNow=v;res0(v)}var r=indexedDB.open(${JSON.stringify(DB)}+(${SPACE_SCRIPT})(),${VERSION});r.onupgradeneeded=function(){["meta","tails","chunks"].forEach(function(n){if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)})};r.onerror=r.onblocked=function(){res(null)};r.onsuccess=function(){var db=r.result,out={meta:{},tails:{}},left=4,k={};function fin(){if(--left)return;k.mk.forEach(function(x,i){out.meta[x]=k.mv[i]});k.tk.forEach(function(x,i){out.tails[x]=k.tv[i]});db.close();res(out.meta.head?out:null)}try{var t=db.transaction(["meta","tails"],"readonly"),m=t.objectStore("meta"),s=t.objectStore("tails");[["mk",m.getAllKeys()],["mv",m.getAll()],["tk",s.getAllKeys()],["tv",s.getAll()]].forEach(function(p){p[1].onsuccess=function(){k[p[0]]=p[1].result;fin()};p[1].onerror=function(){res(null)}})}catch(e){db.close();res(null)}}})}catch(e){}})();`;
