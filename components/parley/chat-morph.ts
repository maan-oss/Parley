"use client";

// Opening a chat from its row: the chat's picture flies from the row to the top of the conversation, as a chat opens in
// WhatsApp or Messages. The browser's view transition does the flight. Its two ends carry a name only for the moment it
// takes, so no two pictures share one. The rest of the screen moves on its own (screenEnter, globals.css), so the page
// does not crossfade. Reduced motion, calm mode and browsers without view transitions open the chat at once.
const NAME = "chat-open";

type Flight = { finished: Promise<unknown> };
type FlightDocument = Document & { startViewTransition?: (update: () => Promise<void>) => Flight };

export function openChatWithFlight(from: HTMLElement | null, chatId: string, open: () => void, still: boolean) {
  const doc = document as FlightDocument;
  if (still || !from || !doc.startViewTransition) return open();
  from.style.viewTransitionName = NAME;
  const landing: { el: HTMLElement | null } = { el: null };
  const flight = doc.startViewTransition(
    () =>
      new Promise<void>((done) => {
        // The row's picture stops being named before the new screen is drawn, so the name is only ever on one picture.
        from.style.viewTransitionName = "";
        open();
        // The conversation's picture is drawn once the chat is open. Look for it a few times, then land on it; if it never
        // comes, the chat is simply there. Timers, not animation frames: no frame is drawn until this update is done.
        let tries = 12;
        const look = () => {
          landing.el = document.querySelector<HTMLElement>(`[data-chat-open-avatar="${chatId}"]`);
          if (landing.el || tries-- <= 0) {
            if (landing.el) landing.el.style.viewTransitionName = NAME;
            return done();
          }
          window.setTimeout(look, 8);
        };
        look();
      }),
  );
  void flight.finished.then(() => {
    from.style.viewTransitionName = "";
    if (landing.el) landing.el.style.viewTransitionName = "";
  });
}
