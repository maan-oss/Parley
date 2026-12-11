// Which wallpapers are Parley Plus's living scenes (living-wallpaper.tsx). Apart from the scenes themselves so a chat can ask
// without loading them: the drawing code arrives only when a chat has one.

export type LivingScene = "dawn" | "lagoon" | "ember" | "moss" | "nocturne" | "blossom";

export function livingSceneOf(wallpaperId: string | undefined | null): LivingScene | null {
  const m = wallpaperId ? /^plus-(dawn|lagoon|ember|moss|nocturne|blossom)$/.exec(wallpaperId) : null;
  return m ? (m[1] as LivingScene) : null;
}
