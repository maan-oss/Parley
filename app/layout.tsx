import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import {
  Anek_Bangla,
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Malayalam,
  Anek_Tamil,
  Anek_Telugu,
  Baloo_Bhai_2,
  Baloo_Chettan_2,
  Baloo_Da_2,
  Baloo_Paaji_2,
  Baloo_Tamma_2,
  Baloo_Tammudu_2,
  Baloo_Thambi_2,
  Caveat,
  Fraunces,
  JetBrains_Mono,
  Kalam,
  Noto_Serif_Bengali,
  Noto_Serif_Devanagari,
  Noto_Serif_Gujarati,
  Noto_Serif_Gurmukhi,
  Noto_Serif_Kannada,
  Noto_Serif_Malayalam,
  Noto_Serif_Tamil,
  Noto_Serif_Telugu,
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
  Inter,
  Nunito,
} from "next/font/google";
import { languageInfo, loadLanguage, stringsFor, t } from "@/lib/i18n";
import { requestAccount, requestLanguage, requestMessageSize, requestPlus, requestTextScale, requestTheme } from "@/lib/server/language";
import { LOOK_SCRIPT } from "@/lib/plus-look-script";
import { LOOK_BARS } from "@/lib/plus-look-bars";
import { DEFAULT_APP_ICON, DEFAULT_APP_THEME } from "@/lib/billing-rules";
import { ARRIVAL_SCRIPT } from "@/lib/switch-veil";
import { BOOT_AGAIN_SCRIPT } from "@/lib/boot-again";
import { KEYBOARD_SCRIPT } from "@/lib/keyboard-viewport";
import { FOCUS_GATE_SCRIPT } from "@/lib/focus-gate";
import { CARRY_SCRIPT } from "@/lib/first-run";
import { SwitchArrival } from "@/components/parley/switch-arrival";
import { THEME_BAR, THEME_SCRIPT } from "@/lib/theme";
import { INSTALL_SCRIPT } from "@/lib/install";
import { MOTION_COOKIE, ROWS_COOKIE, WIDTH_COOKIE, WIDTH_SCRIPT, serverHint } from "@/lib/viewport";
import { EARLY_TAP_SCRIPT } from "@/lib/early-taps";
import { cookies, headers } from "next/headers";
import { I18nProvider } from "@/components/parley/i18n";
import { isTimeZone, TZ_COOKIE } from "@/lib/i18n/format";
import { RootMotion } from "@/components/parley/root-motion";
import { NativeBars } from "@/components/parley/native-bars";
import { TitleTips } from "@/components/parley/tooltip";
import { ViewportHint } from "@/components/parley/viewport";
import "./globals.css";

// The Latin face: San Francisco itself on Apple devices (the system font, named first in the stack below), and Inter
// everywhere else, the open face closest to it in shape, spacing and weight. Inter's optical sizes are on, so a large title
// takes its tighter display cut and body text its open text cut, as San Francisco's do.
// Only the Latin set is fetched ahead with the page (`subsets` names what is preloaded): the extended Latin set (letters such
// as ł, ő, ā, and ₹) is the larger file, 131 KB against 71, and every other set stays in the stylesheet too, so the browser
// fetches it the moment a page has one of its letters. An Apple device never uses Inter for Latin at all.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  display: "swap",
});

// Neither face has Devanagari or Arabic letters, so Hindi and Arabic take these. They aren't preloaded: the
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
// The rounded face of the username under your QR code (Settings → QR code), where the device has no rounded face of its own.
// Not preloaded: fetched only when that screen shows.
const roundedFace = Nunito({ variable: "--font-rounded", subsets: ["latin"], weight: ["800"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });

// The same faces for the Indian scripts, so Hindi, Gujarati, Tamil, Bengali and the rest change with the face too rather than all
// falling back to the plain sans: a serif (Noto Serif), a hand (Kalam for Devanagari, and Ek Type's rounded Baloo for the other
// scripts, which have no hand of their own here) and a condensed (Ek Type's Anek, drawn narrow on its width axis). The typewriter
// face has no Indian letters anywhere, so its words in those scripts take the plain sans (lib/look.ts leaves it out of the cycle
// for them). Like the faces above, none is preloaded, and each is fetched only for letters in its own script.
// (next/font wants each face as a const of its own, with its options written out.)
const serifDeva = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifBeng = Noto_Serif_Bengali({ subsets: ["bengali"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifGujr = Noto_Serif_Gujarati({ subsets: ["gujarati"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifGuru = Noto_Serif_Gurmukhi({ subsets: ["gurmukhi"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifTaml = Noto_Serif_Tamil({ subsets: ["tamil"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifTelu = Noto_Serif_Telugu({ subsets: ["telugu"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifKnda = Noto_Serif_Kannada({ subsets: ["kannada"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifMlym = Noto_Serif_Malayalam({ subsets: ["malayalam"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handDeva = Kalam({ subsets: ["devanagari"], weight: ["700"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handBeng = Baloo_Da_2({ subsets: ["bengali"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handGujr = Baloo_Bhai_2({ subsets: ["gujarati"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handGuru = Baloo_Paaji_2({ subsets: ["gurmukhi"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handTaml = Baloo_Thambi_2({ subsets: ["tamil"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handTelu = Baloo_Tammudu_2({ subsets: ["telugu"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handKnda = Baloo_Tamma_2({ subsets: ["kannada"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const handMlym = Baloo_Chettan_2({ subsets: ["malayalam"], weight: ["600"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowDeva = Anek_Devanagari({ subsets: ["devanagari"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowBeng = Anek_Bangla({ subsets: ["bengali"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowGujr = Anek_Gujarati({ subsets: ["gujarati"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowGuru = Anek_Gurmukhi({ subsets: ["gurmukhi"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowTaml = Anek_Tamil({ subsets: ["tamil"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowTelu = Anek_Telugu({ subsets: ["telugu"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowKnda = Anek_Kannada({ subsets: ["kannada"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const narrowMlym = Anek_Malayalam({ subsets: ["malayalam"], weight: "variable", axes: ["wdth"], display: "swap", preload: false, adjustFontFallback: false, fallback: [] });
const serifIndic = [serifDeva, serifBeng, serifGujr, serifGuru, serifTaml, serifTelu, serifKnda, serifMlym];
const handIndic = [handDeva, handBeng, handGujr, handGuru, handTaml, handTelu, handKnda, handMlym];
const condensedIndic = [narrowDeva, narrowBeng, narrowGujr, narrowGuru, narrowTaml, narrowTelu, narrowKnda, narrowMlym];

// The order matters. The Apple system font first (only Apple devices have it), then Inter for Latin letters; then the
// Devanagari and Arabic faces themselves; then Inter's metric-matched fallback. Each Noto font's own fallback (a local Arial) is left out: Arial has
// Arabic letters on Windows and macOS and would win them before Noto Sans Arabic was reached.
function families(font: { style: { fontFamily: string } }) {
  return font.style.fontFamily.split(",").map((f) => f.trim());
}
const [interFace, ...interFallback] = families(inter);
const fontStack = ["-apple-system", "BlinkMacSystemFont", interFace, families(devanagari)[0], families(arabic)[0], ...scriptFaces.map((f) => families(f)[0]), ...interFallback, "system-ui", "sans-serif"].join(", ");

// A status face's whole stack: the face for Latin letters, its Indian companions, then the app's own stack for every other script.
const statusStack = (face: { style: { fontFamily: string } }, companions: { style: { fontFamily: string } }[]) =>
  [families(face)[0], ...companions.map((f) => families(f)[0]), "var(--font-stack)"].join(", ");
const statusStacks = {
  "--font-status-serif-stack": statusStack(statusSerif, serifIndic),
  "--font-status-hand-stack": statusStack(statusHand, handIndic),
  "--font-status-condensed-stack": statusStack(statusCondensed, condensedIndic),
  "--font-status-mono-stack": statusStack(statusMono, []),
};

// The description is the welcome screen's line, in the language the page is drawn in. The same words and the icon make the
// card a link to Parley shows in other apps (Open Graph and Twitter's card), from the server's public address when it has one.
export async function generateMetadata(): Promise<Metadata> {
  const description = t(await requestLanguage(), "auth.welcome.tagline");
  const base = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  let metadataBase: URL | undefined;
  try {
    metadataBase = base ? new URL(base) : undefined;
  } catch {
    metadataBase = undefined;
  }
  // Parley's icon as the account chose it (lib/plus-icon.ts keeps it in step on the page): the tab's, and the home screen's.
  const { icon } = await requestPlus();
  const icons: Metadata["icons"] =
    icon === DEFAULT_APP_ICON
      ? metadata.icons
      : { icon: [{ url: `/plus-icons/${icon}.svg`, type: "image/svg+xml" }, { url: `/plus-icons/${icon}-192.png`, sizes: "192x192", type: "image/png" }], apple: `/plus-icons/${icon}-180.png` };
  return {
    ...metadata,
    icons,
    ...(metadataBase ? { metadataBase } : {}),
    description,
    // The picture is app/opengraph-image.tsx (and a link's own, under /add and /join); X takes it from Open Graph too.
    openGraph: { type: "website", siteName: "Parley", title: "Parley", description },
    twitter: { card: "summary_large_image", title: "Parley", description },
  };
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

// The browser's bar takes the page's colour in the theme the page is drawn in; for Automatic, the one that matches the phone.
export async function generateViewport(): Promise<Viewport> {
  const theme = await requestTheme();
  // A complete look has a page colour of its own, and the bar takes that.
  const bar = LOOK_BARS[(await requestPlus()).look] ?? THEME_BAR;
  // Safari on an iPhone zooms the whole page in when a field whose words are smaller than 16px is tapped (the message box,
  // a search), and leaves it zoomed: the screen is then cut off at its sides and everything is too big. A largest scale of 1
  // stops that zoom; Safari still lets a person pinch to zoom whatever this says. Only there: elsewhere it would stop the pinch.
  const ua = (await headers()).get("user-agent") ?? "";
  const iphone = /iP(hone|od|ad)/.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua));
  return {
    width: "device-width",
    initialScale: 1,
    ...(iphone ? { maximumScale: 1 } : {}),
    viewportFit: "cover",
    // On Android the keyboard makes the page shorter rather than sliding over it, as an app's does: the chat header stays on
    // screen and the message box sits just above the keys (Chrome's default only shrinks the visible part and slides the
    // whole page up under the status bar). Safari keeps its own way.
    interactiveWidget: "resizes-content",
    // A schedule is decided on the device's clock, so the server starts it like Automatic and the head script settles it.
    themeColor:
      theme === "auto" || theme === "schedule"
        ? [
            { media: "(prefers-color-scheme: light)", color: bar.light },
            { media: "(prefers-color-scheme: dark)", color: bar.dark },
          ]
        : bar[theme === "dark" ? "dark" : "light"],
  };
}

// The root reads the request (the session or the language cookie) so the very first paint is in the person's
// language and direction. With Cache Components that blocks every route beneath it, which costs nothing here:
// every screen already waits for the session. `instant = false` says so, so the build doesn't ask for a
// static shell (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/instant.md).
export const instant = false;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await requestLanguage();
  // Dark is drawn from the server when the choice is known to be dark. Automatic is settled by THEME_SCRIPT before the
  // first paint, since only the browser knows the phone's setting (lib/theme.ts).
  const theme = await requestTheme();
  const textScale = await requestTextScale();
  const messageSize = await requestMessageSize();
  await loadLanguage(lang);
  // The page's language comes with the page, English included (no language is in the app's code), so it's drawn in that
  // language at once.
  const strings = stringsFor(lang);
  const { locale, dir } = languageInfo(lang);
  const jar = await cookies();
  // The zone the browser said it's in last time, so times are drawn in it from the first paint.
  const zoneCookie = jar.get(TZ_COOKIE)?.value;
  const timeZone = zoneCookie && isTimeZone(decodeURIComponent(zoneCookie)) ? decodeURIComponent(zoneCookie) : undefined;
  const hint = serverHint({ width: jar.get(WIDTH_COOKIE)?.value, reduceMotion: jar.get(MOTION_COOKIE)?.value, rows: jar.get(ROWS_COOKIE)?.value }, (await headers()).get("user-agent"));
  // Whose page this is: what the page keeps on the device goes under that account's own names (lib/account-space.ts).
  const account = (await requestAccount()) ?? "";
  // The account's complete look and colours, on <html> from the first paint (the page keeps them in step: lib/plus-look.ts).
  const plus = await requestPlus();
  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${devanagari.variable} ${arabic.variable} ${scriptFaces.map((f) => f.variable).join(" ")} ${statusFaces} ${roundedFace.variable} h-full antialiased${theme === "dark" ? " dark" : ""}`}
      style={{ "--font-stack": fontStack, ...statusStacks, colorScheme: theme === "dark" ? "dark" : "light", ...(textScale !== 1 ? { "--text-scale": String(textScale) } : null), ...(messageSize ? { "--msg-text": `${messageSize / 16}rem` } : null) } as CSSProperties}
      data-theme={theme}
      data-plus-look={plus.look || undefined}
      data-plus-theme={plus.theme !== DEFAULT_APP_THEME ? plus.theme : undefined}
      suppressHydrationWarning
    >
      <head>
        <meta name="parley-account" content={account} />
        <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* A page loading in from an account switch keeps the switch's veil up from its first paint (lib/switch-veil.ts). */}
        <script dangerouslySetInnerHTML={{ __html: ARRIVAL_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CARRY_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: WIDTH_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_TAP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_AGAIN_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: KEYBOARD_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: FOCUS_GATE_SCRIPT }} />
      </head>
      <body className="flex h-dvh flex-col overflow-hidden">
        <ViewportHint hint={hint}>
          <I18nProvider initial={lang} strings={strings} timeZone={timeZone}>
            <RootMotion>
              {children}
              <TitleTips />
            </RootMotion>
            <NativeBars />
            {/* Lifts an account switch's veil once the page has drawn under it, whatever it draws first (the PIN screen of a
                locked account, the chats, or a page outside the app). */}
            <SwitchArrival />
          </I18nProvider>
        </ViewportHint>
      </body>
    </html>
  );
}
