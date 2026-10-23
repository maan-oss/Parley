import { one } from "./pg";
import { cursorOf } from "../sync";

// This database's name for delta-sync cursors (config sync_epoch, made with the schema, lib/server/db.ts). Read once per
// process: it never changes while the database lives.
let epoch: Promise<string> | null = null;
export function syncEpoch(): Promise<string> {
  epoch ??= one<{ value: string }>("SELECT value FROM config WHERE key = 'sync_epoch'").then(
    (row) => {
      if (!row?.value) throw new Error("config has no sync_epoch");
      return row.value;
    },
    (err) => {
      epoch = null;
      throw err;
    },
  );
  return epoch;
}

export async function syncCursor(rev: number): Promise<string> {
  return cursorOf(await syncEpoch(), rev);
}

// The highest rev of the removal notes dropped so far (docs.ts pruneGone). A cursor below it may have missed a removal.
export async function goneHorizon(): Promise<number> {
  const row = await one<{ value: string }>("SELECT value FROM config WHERE key = 'gone_horizon'");
  return row ? Number(row.value) || 0 : 0;
}
