// Where a call's sound plays in the phone apps: the loudspeaker or the earpiece, as WhatsApp's speaker key switches it.
// A browser has no say in this (the system picks), so there every call does nothing. The Capacitor module is loaded only
// when it is needed, so the browser's bundle doesn't change.

type AudioPlugin = {
  setRoute(options: { speaker: boolean; proximity: boolean }): Promise<{ speaker: boolean; headset: boolean }>;
  reset(): Promise<void>;
};

let audioPlugin: Promise<AudioPlugin> | null = null;
// The ParleyAudio plugin: Android's ParleyAudioPlugin.java, iPhone's ParleyAudioPlugin.swift.
function audio(): Promise<AudioPlugin> {
  audioPlugin ??= import("@capacitor/core").then(({ registerPlugin }) => registerPlugin<AudioPlugin>("ParleyAudio"));
  return audioPlugin;
}

// Whether the speaker key can do anything here: only in the phone apps.
export async function canRouteAudio(): Promise<boolean> {
  const { Capacitor } = await import("@capacitor/core");
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() !== "web";
}

// Plays the call through the loudspeaker, or through the earpiece (a headset while one is connected). With proximity on
// and the earpiece chosen, the screen goes dark against the ear. Returns whether a headset took the sound, or null when
// the phone refused.
export async function routeCallAudio(speaker: boolean, proximity: boolean): Promise<{ headset: boolean } | null> {
  try {
    const r = await (await audio()).setRoute({ speaker, proximity });
    return { headset: r.headset };
  } catch {
    return null;
  }
}

// Gives the sound back to the system once the call is over.
export async function resetCallAudio(): Promise<void> {
  try {
    await (await audio()).reset();
  } catch {
    // Nothing to give back.
  }
}
