import { lazyPart } from "./lazy";

// The streets round a place in a chat (map-still.tsx), whose code comes the first time one is shown.
export const StillMap = lazyPart(() => import("./map-still").then((m) => m.StillMap));
