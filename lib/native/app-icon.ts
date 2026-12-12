// The installed app's own icon on the home screen, the one the person chose in Settings (Parley Plus): Android's
// ParleyIconPlugin.java turns on that icon's launcher entry once Parley is left, the iPhone's ParleyIconPlugin.swift sets it as
// the alternate icon. A browser, or a phone app from before the plugin, does nothing here.
import { hasNativePlugin, nativePlugin } from "./plugin";

type IconPlugin = { set(options: { icon: string }): Promise<{ icon: string }> };
const icon = nativePlugin<IconPlugin>("ParleyIcon");
let asked = "";

export function setAppIcon(id: string): void {
  if (id === asked || !(hasNativePlugin("ParleyIcon", "android") || hasNativePlugin("ParleyIcon", "ios"))) return;
  asked = id;
  icon()
    .then(({ plugin }) => plugin.set({ icon: id }))
    .catch(() => {
      asked = "";
    });
}
