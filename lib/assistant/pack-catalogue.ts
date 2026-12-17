// Parley AI's published expert packs. Written by tools/pack-factory/publish.mjs, and only for a pack that beat the core alone
// in the gym with no case it made worse; don't edit it by hand. Empty until the first pack is trained.

import { MODELS, type ModelId } from "./engine";
import type { Pack } from "./packs";

export const CATALOGUE: Pack[] = [];

export function packsFor(core: ModelId): Pack[] {
  return CATALOGUE.filter((p) => p.core === core && p.coreFile === MODELS[core].file);
}
