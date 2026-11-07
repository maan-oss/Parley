// "Send when online": a message booked to go as soon as someone else in its chat is online, rather than at a set time. The
// server keeps it at this time, far past any real one, until a person in the chat comes online (lib/server/scheduled.ts
// moves it to now then). Shared by the browser, which books it and shows it, and the server, which holds it.
export const WHEN_ONLINE = 8_640_000_000_000_000;

export function isWhenOnline(sendAt: number): boolean {
  return sendAt === WHEN_ONLINE;
}
