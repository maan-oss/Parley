// Set once a browser has seen the first run's opening (components/parley/first-run.tsx), so it plays once. Read on the server
// too (app/welcome/page.tsx), so the page is drawn the right way from its first frame.
export const HELLO_COOKIE = "parley-hello";

// The element the first run's mark lands on in Chats carries this attribute (components/parley/first-run.tsx): "mark" when it
// is the same picture, so the travelling mark becomes it, or "art" when it is another picture in the same place.
export const HANDOFF_TARGET = "data-first-run-target";
