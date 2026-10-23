"use client";

import { useEffect, useState } from "react";

// How many chats are stored on this device, for the Chats list's shelf row. Zero while it loads or when storage
// isn't available. The store's code loads after the list is on screen, so the list doesn't wait for it.
export function useImportedCount(): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    let off = () => {};
    void import("@/lib/import/store")
      .then(({ listChats, subscribeImports }) => {
        if (!alive) return;
        const read = () =>
          listChats()
            .then((chats) => {
              if (alive) setCount(chats.length);
            })
            .catch(() => {});
        void read();
        off = subscribeImports(() => {
          void read();
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
      off();
    };
  }, []);
  return count;
}
