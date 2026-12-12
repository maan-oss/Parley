// What the ringing needs of the person's own sounds (lib/custom-sounds.ts keeps these up to date): each one's name and its
// decoded audio, by id, read by the rings (components/parley/ringtone-sounds.ts) and the names
// (components/parley/ringtone-name.ts) without loading the rest of custom-sounds.ts.
export const soundBuffers = new Map<string, AudioBuffer>();
export const soundNames = new Map<string, string>();
const soundKey = (id: string) => id.replace(/^sound:/, "");
export const soundBuffer = (id: string): AudioBuffer | undefined => soundBuffers.get(soundKey(id));
export const soundName = (id: string): string | undefined => soundNames.get(soundKey(id));
