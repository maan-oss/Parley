// A summary's points, tidied so they read as a summary and not as quoted messages (components/parley/summary.tsx):
// - a plan and the change to it become one point: "Mum wants everyone over for dinner" and "Actually she moved it to
//   Saturday at 8pm instead" read "Mum wants everyone over for dinner on Saturday at 8pm", and "lunch at 1pm" then "push it
//   to 2pm" reads "Lunch at 2pm";
// - greetings and fillers in front go ("Hey!", "Actually", "Btw"), and a trailing "instead";
// - "me" and "my" in someone else's message become their name, since the reader is not them, and the reader's own name in
//   front ("Ben, are you coming?") goes.
// Pure functions, no imports beyond the recap's types, so the app's copy (Recap.kt) can be checked against it.

import type { ChatLine, Point } from "./recap";

// Words in front that say nothing: a greeting, a filler, a "so".
const LEAD = /^\s*(hey+|hi+|hello|hiya|yo|ok(ay)?|yep|yeah|yes|sure|so|actually|btw|by the way|also|guys|folks|everyone|all|arre|yaar|accha|acha|suno|oye)\b[\s!,.:;-]*/i;
const TRAIL = /[\s,]*\b(instead|now|then|ok(ay)?|guys|yaar)\s*([.!]*)\s*$/i;
// A change that points back at the plan it changes.
const CHANGE_BACK = /\b(moved|move|changed?|resched\w*|postpon\w*|push(ed)?|shift(ed)?)\b.*\b(it|that|this|the plan)\b|\b(it|that|this|the plan)\b.*\b(moved|changed|postponed|pushed|shifted)\b/i;
// When something happens, as words to carry over: a day, then perhaps a time; or a time alone.
const DAY = "(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thurs|fri|sat|sun|next week|this weekend|the weekend)";
const TIME = "(\\d{1,2}(:\\d{2})? ?(am|pm)|\\d{1,2}(:\\d{2})?|noon|midnight)";
const PART = "(\\s+(morning|afternoon|evening|night))?";
const WHEN_PHRASE = new RegExp(`\\b(on\\s+)?${DAY}${PART}(\\s+(at|@)\\s+${TIME})?\\b|\\b(at|@|to)\\s+${TIME}\\b`, "i");
// What a plan is about: an event, which a change of time carries over to.
const EVENT = /\b(dinner|lunch|breakfast|party|meeting|meet ?up|call|movie|match|game|trip|wedding|puja|pooja|function|event|class|practice|drinks|coffee|catch ?up|get ?together|bbq|picnic)\b/i;

// Lines found for a question, with any later change to them close after ("moved it to Saturday at 8"), so the answer can give
// the plan as it stands (tidyPoints then makes the two one point). In the order they were sent.
export function withChanges(found: ChatLine[], lines: ChatLine[]): ChatLine[] {
  const order = new Map(lines.map((l, i) => [l.id, i]));
  const out = new Map(found.map((l) => [l.id, l]));
  for (const l of found) {
    const i = order.get(l.id);
    if (i === undefined || !EVENT.test(l.text)) continue;
    for (let j = i + 1; j < Math.min(lines.length, i + 9); j++) {
      if (CHANGE_BACK.test(lines[j].text) && WHEN_PHRASE.test(lines[j].text)) out.set(lines[j].id, lines[j]);
    }
  }
  return [...out.values()].sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

export function tidyPoints(points: Point[], lines: ChatLine[], meName: string): Point[] {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const order = new Map(lines.map((l, i) => [l.id, i]));
  const out = points.map((p) => ({ ...p, refs: [...p.refs] }));
  // A change to a plan, with the plan it changes a little before it in the chat: one point, the plan with the new time, where
  // the plan's point was (or the change's, when the plan didn't make the summary).
  for (let i = out.length - 1; i >= 0; i--) {
    const change = byId.get(out[i].refs[0] ?? "");
    if (!change || !CHANGE_BACK.test(change.text)) continue;
    const when = change.text.match(WHEN_PHRASE)?.[0]?.replace(/^on\s+/i, "");
    if (!when) continue;
    const ci = order.get(change.id) ?? -1;
    let event: ChatLine | undefined;
    for (let j = ci - 1; j >= Math.max(0, ci - 8); j--) {
      if (EVENT.test(lines[j].text)) {
        event = lines[j];
        break;
      }
    }
    if (!event) continue;
    const plan = bare(event.text);
    const said = /^(at|@|to)\s/i.test(when) || /^(today|tonight|tomorrow)/i.test(when) ? when.replace(/^(@|to)\s*/i, "at ") : `on ${when}`;
    const joined = WHEN_PHRASE.test(plan) ? plan.replace(WHEN_PHRASE, said) : `${plan} ${said}`;
    const e = out.findIndex((p) => p.refs[0] === event!.id);
    const merged = { text: joined, refs: [change.id, event.id] };
    if (e >= 0) {
      out[e] = merged;
      out.splice(i, 1);
    } else out[i] = merged;
  }
  return out.map((p) => {
    const line = byId.get(p.refs.at(-1) ?? "");
    const text = p.refs.length > 1 ? p.text : line ? bare(line.text, meName) : p.text;
    return { ...p, text: line && !line.mine ? theirs(text, line.who, meName) : text };
  });
}

// The words of a message without the greeting in front, the filler at the end, or a closing full stop; first letter up.
function bare(text: string, meName = ""): string {
  let t = text.replace(/\s+/g, " ").trim();
  // "Ben, are you coming?" to Ben is "Are you coming?".
  const me = meName.split(/\s+/)[0];
  if (me && me.length > 1 && t.toLocaleLowerCase().startsWith(me.toLocaleLowerCase()) && /^[\s,:!-]/.test(t.slice(me.length))) t = t.slice(me.length).replace(/^[\s,:!-]+/, "");
  for (let i = 0; i < 3 && LEAD.test(t) && t.replace(LEAD, "").length > 3; i++) t = t.replace(LEAD, "");
  t = t.replace(TRAIL, "$2").replace(/[.]+$/, "").trim();
  if (t.length > 160) t = `${t.slice(0, 159).trimEnd()}…`;
  return t && !/^https?:/i.test(t) ? t[0].toLocaleUpperCase() + t.slice(1) : t;
}

// "send it to me" in Ann's message is "send it to Ann" for the reader.
function theirs(text: string, who: string, meName: string): string {
  const first = who.split(/\s+/)[0] || who;
  if (!first || first === meName.split(/\s+/)[0]) return text;
  return text.replace(/\bme\b/g, first).replace(/\bmy\b/g, `${first}'s`);
}
