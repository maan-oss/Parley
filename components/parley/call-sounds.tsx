"use client";

import { useEffect, useRef } from "react";
import { useCallView, useGroupView } from "./provider";
import { startRing, startWhenLoaded } from "./tones";
import type { CallCue, CallLoop } from "./call-cues";

// The call's other sounds load with the first call that needs them.
const cues = () => import("./call-cues");
const startCallLoop = (kind: CallLoop) => startWhenLoaded(cues(), (m) => m.startCallLoop(kind));
const playCallCue = (name: CallCue) => void cues().then((m) => m.playCallCue(name), () => undefined);

// What a call sounds like at every stage, on both phones, wherever in Parley the person is (the call's own screen may be
// folded away into its bar while it rings). The one being called hears the ring (incoming-call.tsx); everything else is here.
//
// Calling someone: a soft pulse while the call is being placed, the ringing tone once their Parley rings, the call-waiting
// pips if they are on another call. Then, either way round: two notes up as the call connects, quick ticks while a dropped
// line is found again, and at the end the sound of how it ended (hung up, engaged, turned down, not answered, failed).
// A group call: the same two notes going in and coming out, and a small one as each other person joins or leaves.
export function CallSounds() {
  const call = useCallView();
  const group = useGroupView();

  const placing = call.phase === "outgoing" && !call.callId && !call.error;
  const ringing = call.phase === "outgoing" && !!call.callId && call.screening !== "screen" && !call.calleeBusy;
  const waiting = call.phase === "outgoing" && !!call.callId && call.calleeBusy;
  const finding = (call.phase === "active" || call.phase === "connecting") && call.reconnecting;
  useEffect(() => (placing ? startCallLoop("dialing") : undefined), [placing]);
  useEffect(() => (ringing ? startRing("outgoing") : undefined), [ringing]);
  useEffect(() => (waiting ? startCallLoop("waiting") : undefined), [waiting]);
  useEffect(() => (finding ? startCallLoop("reconnecting") : undefined), [finding]);

  // One-to-one: the cue for each change of stage.
  const was = useRef(call.phase);
  const { phase, endReason, direction } = call;
  useEffect(() => {
    const before = was.current;
    was.current = phase;
    if (before === phase) return;
    if (phase === "active") return playCallCue("connected");
    if (phase !== "ended" || before === "idle") return;
    // Rung and not picked up, or picked up on another of this person's devices: the ring stopping says it.
    if (direction === "in" && before === "incoming" && endReason !== "declined" && endReason !== "hangup") return;
    if (endReason === "moved") return;
    const out = direction === "out" && before === "outgoing";
    const cue: CallCue =
      endReason === "busy"
        ? "busy"
        : endReason === "declined" && out
          ? "declined"
          : (endReason === "timeout" || endReason === "missed" || endReason === "unavailable") && out
            ? "unanswered"
            : endReason === "failed" || endReason === "permission"
              ? "failed"
              : "ended";
    playCallCue(cue);
  }, [phase, endReason, direction]);

  // A group call: in, out, and the others coming and going (not the people already there as this person walks in).
  const groupWas = useRef(group.phase);
  const liveSince = useRef(0);
  const others = group.phase === "live" ? group.peers.length : -1;
  const othersWas = useRef(others);
  useEffect(() => {
    const before = groupWas.current;
    groupWas.current = group.phase;
    if (before !== group.phase) {
      if (group.phase === "live") {
        liveSince.current = performance.now();
        playCallCue("connected");
      } else if (before === "live") playCallCue("ended");
    }
    const had = othersWas.current;
    othersWas.current = others;
    if (had < 0 || others < 0 || had === others || performance.now() - liveSince.current < 2500) return;
    playCallCue(others > had ? "joined" : "left");
  }, [group.phase, others]);

  return null;
}
