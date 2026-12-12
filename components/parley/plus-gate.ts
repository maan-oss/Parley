"use client";

import { inPhoneApp } from "@/lib/native/plugin";
import { useApp } from "./provider";

// Whether this person has Plus (member), and whether it is offered here at all: Plus is sold on the web only, so the phone
// app doesn't offer it (it still gives members everything they have).
export function usePlusGate() {
  const { state } = useApp();
  const member = !!state.plusOn && !!state.plus?.plus;
  const offered = !!state.plusOn && !inPhoneApp();
  return { member, offered, shown: member || offered };
}
