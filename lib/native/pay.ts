// Opening the payer's own UPI app from a payment card. In a phone's browser the card's Pay with UPI is an ordinary link to
// upi://pay, which the browser hands to the phone (Android shows its app chooser). In the Android app the web view would
// hand it over without a word when no UPI app is installed, so the ParleyPay plugin (ParleyPayPlugin.java) checks for one
// first, shows the chooser itself, and says whether anything opened. The Capacitor module is loaded only when it is needed.

type PayPlugin = {
  openUpi(options: { url: string; title: string }): Promise<{ opened: boolean; apps: number }>;
};

let payPlugin: Promise<PayPlugin> | null = null;
function plugin(): Promise<PayPlugin> {
  payPlugin ??= import("@capacitor/core").then(({ registerPlugin }) => registerPlugin<PayPlugin>("ParleyPay"));
  return payPlugin;
}

type CapacitorGlobal = { isNativePlatform?: () => boolean; getPlatform?: () => string };

// Whether this is the Android app. Read from the global the shell puts on the page, so a tap can decide at once (a link's
// default has to be stopped inside the tap).
export function inAndroidApp(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  return !!cap?.isNativePlatform?.() && cap.getPlatform?.() === "android";
}

// Whether a UPI app can be opened here at all: a phone (or the phone apps). A computer shows the card's UPI QR code instead.
export function canOpenUpiApps(): boolean {
  if (typeof navigator === "undefined") return false;
  if (inAndroidApp()) return true;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (cap?.isNativePlatform?.()) return true;
  const ua = navigator.userAgent;
  const mobile = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile;
  return mobile === true || /Android|iPhone|iPod|iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

// Opens the UPI app chooser in the Android app. Null when the plugin isn't there (an older app); opened: false when no UPI
// app is installed.
export async function openUpiInApp(url: string, title: string): Promise<{ opened: boolean; apps: number } | null> {
  try {
    return await (await plugin()).openUpi({ url, title });
  } catch {
    return null;
  }
}
