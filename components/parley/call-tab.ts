// This tab's id, sent when it places, answers, joins or takes over a call. Doing so from another tab or device moves the
// call there, and this tab leaves it ("moved"), as WhatsApp's call transfer does. One id for one-to-one and group calls.
export const TAB = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `tab-${Math.random().toString(36).slice(2, 12)}`;
