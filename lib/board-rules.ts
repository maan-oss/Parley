// The limits of a group's board (lib/boards.ts), shared by the browser, the phone app and the server (lib/server/boards.ts).
// Nothing here loads anything.

// A board's own id (in its link) and a thing's id on it.
export const BOARD_ID_RE = /^[A-Za-z0-9_-]{22}$/;
export const BOARD_ITEM_ID_RE = /^[A-Za-z0-9_-]{16}$/;
// Things one board holds, and how many of them can be pinned to its top.
export const BOARD_ITEMS_MAX = 60;
export const BOARD_PINNED_MAX = 6;
// Sealed sizes the server takes: one thing, the ticks on a list, and the board's own face (its name, a line, its cover).
export const BOARD_BODY_MAX = 6_000;
export const BOARD_STATE_MAX = 1_200;
export const BOARD_META_MAX = 3_000;
// Things one person can add to boards in a day.
export const BOARD_ADDS_PER_DAY = 150;

// What a thing holds, as its maker writes it.
export const BOARD_TITLE_CHARS = 80;
export const BOARD_TEXT_CHARS = 1_000;
export const BOARD_LIST_MAX = 20;
export const BOARD_LINE_CHARS = 80;
export const BOARD_URL_CHARS = 600;
export const BOARD_PLACE_CHARS = 120;
export const BOARD_ABOUT_CHARS = 300;
// The colours a note or a list can be, and the covers a board can wear (the plan covers, plan-parts.tsx).
export const BOARD_TONES = 6;
export const BOARD_COVERS = 6;

// A board's link: its site, its id and its key (lib/boards.ts, boardLink).
export const BOARD_LINK_RE = /https?:\/\/([^\s/]+)\/board\/([A-Za-z0-9_-]{22})#k=([A-Za-z0-9_-]{43})/;
