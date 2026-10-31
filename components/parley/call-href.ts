import type { CallMedia, Id } from "@/lib/types";
import type { GroupLive } from "./group-call-controller";

// Where the group's call button leads: joining when a call is already going on, starting one otherwise. Kept apart from the
// call screen, so the Calls list and a call's line in a chat don't load the whole call screen to make a link.
export function groupCallHref(chatId: Id, media: CallMedia, live?: GroupLive) {
  return `/group-call/${chatId}?media=${media}&dir=${live ? "join" : "start"}`;
}
