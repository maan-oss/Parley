// Values the first screen needs one of, each kept apart from the file it belongs to (which passes it on): taking a number
// from a large file brought the whole of it into the first load (e2e/perf-budget.mjs).

// A day in ms (defaults.ts).
export const DAY = 24 * 60 * 60_000;

// The most guests one person can bring to an event that allows them (events.ts).
export const EVENT_GUESTS_MAX = 5;

// A plan's link in a message: its site, its id and its key (plan-rules.ts; made by lib/plans.ts, planLink).
export const PLAN_LINK_RE = /https?:\/\/([^\s/]+)\/plan\/([A-Za-z0-9_-]{22})#k=([A-Za-z0-9_-]{43})/;

// The assistant's own chat: the same as in assistant/ask.ts, which imports nothing, so that Node can test it.
export const ASSISTANT_ID = "parley-ai";
export const isAssistantId = (id: string) => id === ASSISTANT_ID;
