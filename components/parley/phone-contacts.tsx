"use client";

import { useState } from "react";
import {  } from "@/lib/cn";
import type { PhoneContact } from "@/lib/native/contacts";
import { Button, Sheet, PickMark } from "./ui";
import { useT } from "./i18n";

// The phone's contacts with a number, in the Capacitor apps: the person ticks who to check on Parley. Only the numbers of
// the ticked contacts leave the screen (onCheck); the list itself is never sent anywhere.
export function PhoneContactsSheet({
  contacts,
  onCheck,
  onClose,
}: {
  contacts: PhoneContact[];
  onCheck: (numbers: string[]) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const numbers = contacts.filter((c) => picked.has(c.id)).flatMap((c) => c.numbers);

  return (
    <Sheet open onClose={onClose} title={t("chats.new.chooseContacts")}>
      <div className="flex flex-col gap-4 px-4 pb-6">
        <ul role="list" className="glass no-scrollbar max-h-[60vh] divide-y divide-foreground/[0.07] overflow-y-auto rounded-[22px]">
          {contacts.map((c) => {
            const on = picked.has(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(c.id)}
                  className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-start transition-colors duration-base hover:bg-foreground/[0.065]"
                >
                  <PickMark on={on} size={24} />
                  <span className="min-w-0 flex-1">
                    <span dir="auto" className="block truncate text-[15px] font-medium">
                      {c.name}
                    </span>
                    <span className="block truncate text-[12.5px] text-muted-foreground tabular-nums" dir="ltr">
                      {c.numbers[0]}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <Button onClick={() => onCheck(numbers)} disabled={numbers.length === 0}>
          {numbers.length > 0 ? t("chats.new.checkContacts", { count: picked.size }) : t("chats.new.chooseContacts")}
        </Button>
      </div>
    </Sheet>
  );
}
