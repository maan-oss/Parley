// On a phone or tablet the keyboard comes up only when the person asks for it: by tapping a field (or something that holds
// one), or by a choice that is about typing (Reply, Edit, Search, adding text to a picture). A screen or sheet opening, a
// tab or a colour being picked, or the focus coming back to a field after a picker closes, never brings it up. Those were
// all the browser's focus() moving into a field: a field focused on a phone is a keyboard on the screen.
//
// Runs in <head>, before anything is drawn (app/layout.tsx), and wraps focus() for text fields on touch screens only. A focus
// goes through when:
// - the field was tapped, or something holding it, or its label;
// - the keys are already up for another field (moving between fields), or were a moment ago;
// - the code asked for it on purpose a moment before (allowTyping(), below), or the field is marked data-focus-free (the chat's
//   message box, whose every focus is the person's own doing: reply, edit, the keyboard key in the emoji panel).
// Anything else is dropped. Computers (a mouse or a trackpad) are left alone: there is no keyboard to bring up. So is a
// browser driven by a test (navigator.webdriver), whose fill() focuses fields from script.
export const FOCUS_GATE_SCRIPT = `(function(){
try{if(!matchMedia("(hover: none) and (pointer: coarse)").matches||navigator.webdriver)return}catch(e){return}
var P=HTMLElement.prototype,orig=P.focus,down=null,downAt=0,leftAt=0,until=0;
function typing(el){return!!el&&((el.tagName==="TEXTAREA"&&!el.readOnly)||el.isContentEditable||(el.tagName==="INPUT"&&!el.readOnly&&!/^(button|checkbox|radio|range|color|file|submit|reset|image|hidden)$/i.test(el.type)))}
document.addEventListener("pointerdown",function(e){down=e.target;downAt=Date.now()},true);
document.addEventListener("focusout",function(e){if(typing(e.target))leftAt=Date.now()},true);
window.__parleyAllowTyping=function(){until=Date.now()+1500};
function ok(el){
if(!typing(el))return true;
var now=Date.now(),a=document.activeElement;
if(a===el||(a&&typing(a)))return true;
if(now-leftAt<700||now<until)return true;
if(el.closest&&el.closest("[data-focus-free]"))return true;
var t=down;if(t&&t.nodeType===1&&now-downAt<1500){if(t===el||el.contains(t)||t.contains(el))return true;var l=t.closest&&t.closest("label");if(l&&(l.control===el||l.contains(el)))return true}
return false}
P.focus=function(o){if(ok(this))return orig.call(this,o)};
})();`;

// Says the next focus into a field (within a moment) is the person's own wish to type: Reply, Edit, a search opened from a
// menu, text added to a picture.
export function allowTyping(): void {
  if (typeof window === "undefined") return;
  (window as Window & { __parleyAllowTyping?: () => void }).__parleyAllowTyping?.();
}
