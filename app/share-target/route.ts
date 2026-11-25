// A share that reached the server rather than the service worker (Parley's worker not running yet): the files can't be
// kept here, so Imported chats opens to pick them instead.
export function POST(request: Request) {
  return Response.redirect(new URL("/imports", request.url), 303);
}
