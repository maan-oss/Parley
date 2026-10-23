import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import {
  Caveat,
  Fraunces,
  JetBrains_Mono,
  Noto_Sans,
  Noto_Sans_Arabic,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Georgian,
  Noto_Sans_Gujarati,
  Noto_Sans_Gurmukhi,
  Noto_Sans_Hebrew,
  Noto_Sans_Kannada,
  Noto_Sans_Lao,
  Noto_Sans_Malayalam,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
  Noto_Sans_Thai,
  Oswald,
  Sora,
} from "next/font/google";
import { languageInfo, loadLanguage, stringsFor, t } from "@/lib/i18n";
import { requestLanguage } from "@/lib/server/language";
import { MOTION_COOKIE, ROWS_COOKIE, WIDTH_COOKIE, WIDTH_SCRIPT, serverHint } from "@/lib/viewport";
import { EARLY_TAP_SCRIPT } from "@/lib/early-taps";
import { cookies, headers } from "next/headers";
import { I18nProvider } from "@/components/parley/i18n";
import { isTimeZone, TZ_COOKIE } from "@/lib/i18n/format";
import { RootMotion } from "@/components/parley/root-motion";
import { ViewportHint } from "@/components/parley/viewport";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Sora has no Devanagari or Arabic letters, so Hindi and Arabic take these. They aren't preloaded: the
// browser fetches one only when a page has letters in its script (Google's unicode-range subsets).
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

const arabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

// The scripts the other languages are written in (Hebrew, the Indian scripts, Thai, Lao, Georgian, and Cyrillic and
// Greek through Noto Sans). Like Devanagari and Arabic, each is fetched only when a page has letters in its script.
const hebrewFace = Noto_Sans_Hebrew({ variable: "--font-hebrew", subsets: ["hebrew"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const bengaliFace = Noto_Sans_Bengali({ variable: "--font-bengali", subsets: ["bengali"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const gujaratiFace = Noto_Sans_Gujarati({ variable: "--font-gujarati", subsets: ["gujarati"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const gurmukhiFace = Noto_Sans_Gurmukhi({ variable: "--font-gurmukhi", subsets: ["gurmukhi"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const tamilFace = Noto_Sans_Tamil({ variable: "--font-tamil", subsets: ["tamil"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const teluguFace = Noto_Sans_Telugu({ variable: "--font-telugu", subsets: ["telugu"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const kannadaFace = Noto_Sans_Kannada({ variable: "--font-kannada", subsets: ["kannada"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const malayalamFace = Noto_Sans_Malayalam({ variable: "--font-malayalam", subsets: ["malayalam"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const sinhalaFace = Noto_Sans_Sinhala({ variable: "--font-sinhala", subsets: ["sinhala"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const thaiFace = Noto_Sans_Thai({ variable: "--font-thai", subsets: ["thai"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const laoFace = Noto_Sans_Lao({ variable: "--font-lao", subsets: ["lao"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const georgianFace = Noto_Sans_Georgian({ variable: "--font-georgian", subsets: ["georgian"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const cyrillicGreekFace = Noto_Sans({ variable: "--font-noto-sans", subsets: ["cyrillic", "greek"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const scriptFaces = [hebrewFace, bengaliFace, gujaratiFace, gurmukhiFace, tamilFace, teluguFace, kannadaFace, malayalamFace, sinhalaFace, thaiFace, laoFace, georgianFace, cyrillicGreekFace];

// The faces a text status update can be set in (STATUS_FONTS in lib/look.ts). None is preloaded: a page
// fetches one only when it shows an update set in it.
const statusSerif = Fraunces({ variable: "--font-status-serif", subsets: ["latin"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const statusHand = Caveat({ variable: "--font-status-hand", subsets: ["latin"], weight: ["700"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const statusCondensed = Oswald({ variable: "--font-status-condensed", subsets: ["latin"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const statusMono = JetBrains_Mono({ variable: "--font-status-mono", subsets: ["latin"], weight: ["700"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const statusFaces = [statusSerif, statusHand, statusCondensed, statusMono].map((f) => f.variable).join(" ");

// The order matters. Sora first for Latin letters; then the Devanagari and Arabic faces themselves; then
// Sora's metric-matched fallback. Each Noto font's own fallback (a local Arial) is left out: Arial has
// Arabic letters on Windows and macOS and would win them before Noto Sans Arabic was reached.
function families(font: { style: { fontFamily: string } }) {
  return font.style.fontFamily.split(",").map((f) => f.trim());
}
const [soraFace, ...soraFallback] = families(sora);
const fontStack = [soraFace, families(devanagari)[0], families(arabic)[0], ...scriptFaces.map((f) => families(f)[0]), ...soraFallback, "system-ui", "sans-serif"].join(", ");

// The description is the welcome screen's line, in the language the page is drawn in.
export async function generateMetadata(): Promise<Metadata> {
  return { ...metadata, description: t(await requestLanguage(), "auth.welcome.tagline") };
}

const metadata: Metadata = {
  title: "Parley",
  applicationName: "Parley",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/apple-icon.png",
  },
  appleWebApp: { capable: true, title: "Parley", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f5f1e8",
};

// The root reads the request (the session or the language cookie) so the very first paint is in the person's
// language and direction. With Cache Components that blocks every route beneath it, which costs nothing here:
// every screen already waits for the session. `instant = false` says so, so the build doesn't ask for a
// static shell (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/instant.md).
export const instant = false;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await requestLanguage();
  await loadLanguage(lang);
  // English is already in the browser's bundle. Any other language's words come with the page, so it's drawn in that
  // language at once.
  const strings = lang === "en" ? undefined : stringsFor(lang);
  const { locale, dir } = languageInfo(lang);
  const jar = await cookies();
  // The zone the browser said it's in last time, so times are drawn in it from the first paint.
  const zoneCookie = jar.get(TZ_COOKIE)?.value;
  const timeZone = zoneCookie && isTimeZone(decodeURIComponent(zoneCookie)) ? decodeURIComponent(zoneCookie) : undefined;
  const hint = serverHint({ width: jar.get(WIDTH_COOKIE)?.value, reduceMotion: jar.get(MOTION_COOKIE)?.value, rows: jar.get(ROWS_COOKIE)?.value }, (await headers()).get("user-agent"));
  return (
    <html
      lang={locale}
      dir={dir}
      className={`${sora.variable} ${devanagari.variable} ${arabic.variable} ${scriptFaces.map((f) => f.variable).join(" ")} ${statusFaces} h-full antialiased`}
      style={{ "--font-stack": fontStack, colorScheme: "light" } as CSSProperties}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: WIDTH_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_TAP_SCRIPT }} />
      </head>
      <body className="flex h-dvh flex-col overflow-hidden">
        <ViewportHint hint={hint}>
          <I18nProvider initial={lang} strings={strings} timeZone={timeZone}>
            <RootMotion>{children}</RootMotion>
          </I18nProvider>
        </ViewportHint>
      </body>
    </html>
  );
}
