import { sceneUrl, type SceneId } from "./catalogue";

// The background pictures, fetched and decoded when first picked. The last few stay decoded, so flicking between
// them in the picker doesn't fetch again.

export interface Scene {
  picture: ImageBitmap;
  // Average brightness (0 to 1), to sit the picture in the room's light.
  mean: number;
}

const KEEP = 3;
const loaded = new Map<SceneId, Promise<Scene>>();

export function loadScene(id: SceneId): Promise<Scene> {
  let scene = loaded.get(id);
  if (scene) {
    // Most recently used goes to the back of the line.
    loaded.delete(id);
    loaded.set(id, scene);
    return scene;
  }
  scene = fetchScene(id);
  void scene.catch(() => loaded.delete(id));
  loaded.set(id, scene);
  while (loaded.size > KEEP) {
    const oldest = loaded.keys().next().value;
    if (oldest === undefined) break;
    const old = loaded.get(oldest);
    loaded.delete(oldest);
    void old?.then((s) => s.picture.close(), () => undefined);
  }
  return scene;
}

async function fetchScene(id: SceneId): Promise<Scene> {
  const res = await fetch(sceneUrl(id));
  if (!res.ok) throw new Error(`video effects: background ${id} ${res.status}`);
  const picture = await createImageBitmap(await res.blob());
  return { picture, mean: averageBrightness(picture) };
}

function averageBrightness(picture: ImageBitmap): number {
  const w = 32;
  const h = 18;
  let ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null = null;
  if (typeof OffscreenCanvas !== "undefined") ctx = new OffscreenCanvas(w, h).getContext("2d");
  if (!ctx) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    ctx = canvas.getContext("2d");
  }
  if (!ctx) return 0.5;
  ctx.drawImage(picture, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  return sum / (w * h) / 255;
}
