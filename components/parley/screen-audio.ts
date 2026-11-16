// A shared screen's own sound: a tab's, or where the system offers it (Chrome and Edge on Windows and ChromeOS) the whole
// computer's. It is mixed into the microphone the call already sends, so the people in the call hear both on the one audio
// slot, with nothing to set up again. Muting still works on the microphone alone: a muted (disabled) microphone feeds silence
// into the mix, and the shared sound carries on, as it does in Meet.

// What the screen picker is asked for: the picture, and its sound when there is any. The browser shows a "Share audio" choice
// beside the picture; nothing is asked of the person here.
export const DISPLAY_MEDIA = { video: true, audio: true, systemAudio: "include" } as DisplayMediaStreamOptions;

export interface ScreenMix {
  // What the call sends in place of the microphone while the screen is shared.
  track: MediaStreamTrack;
  // Puts a newly opened microphone into the mix (a microphone picked during the share).
  setMic: (mic: MediaStreamTrack | null) => void;
  stop: () => void;
}

// The microphone and the screen's sound as one track. Null when the screen has no sound or the browser can't mix.
export function mixScreenAudio(mic: MediaStreamTrack | null | undefined, screen: MediaStreamTrack | null | undefined): ScreenMix | null {
  if (!screen || typeof window === "undefined") return null;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    const ctx = new Ctx();
    const out = ctx.createMediaStreamDestination();
    const from = (t: MediaStreamTrack) => {
      const node = ctx.createMediaStreamSource(new MediaStream([t]));
      node.connect(out);
      return node;
    };
    const shared = from(screen);
    let micNode = mic ? from(mic) : null;
    void ctx.resume().catch(() => {});
    const track = out.stream.getAudioTracks()[0];
    if (!track) {
      void ctx.close().catch(() => {});
      return null;
    }
    return {
      track,
      setMic: (next) => {
        micNode?.disconnect();
        micNode = next ? from(next) : null;
      },
      stop: () => {
        shared.disconnect();
        micNode?.disconnect();
        track.stop();
        screen.stop();
        void ctx.close().catch(() => {});
      },
    };
  } catch {
    return null;
  }
}
