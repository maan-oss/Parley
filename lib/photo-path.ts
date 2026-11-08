// A profile picture's path as the apps show it. A still picture is "/media/<id>". A moving one (a short looping video,
// made from a clip or from the avatar maker) carries "?motion=1", so every place that shows a picture knows to play it.
// The server adds the mark from the file's own type, and the browser reads it back here.

export const MOTION_MARK = "motion=1";

export function photoPath(id: string, motion: boolean): string {
  return motion ? `/media/${id}?${MOTION_MARK}` : `/media/${id}`;
}

export function isMotionPath(src: string | null | undefined): boolean {
  return !!src && new RegExp(`[?&]${MOTION_MARK}(?:&|$)`).test(src);
}

// The most a moving photo is kept at: a few seconds at 512 pixels come to well under this.
export const MOTION_MAX_BYTES = 3 * 1024 * 1024;
export const MOTION_MIME = ["video/mp4", "video/webm"] as const;

// The id of a profile photo's file from its path, with or without the moving mark (null for anything else).
export function photoFileId(src: string | null | undefined): string | null {
  return src ? (/^\/media\/([A-Za-z0-9_-]{8,64})(?:\?motion=1)?$/.exec(src)?.[1] ?? null) : null;
}
