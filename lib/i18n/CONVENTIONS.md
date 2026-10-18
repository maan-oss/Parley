# Translating Parley: conventions

Parley's menus and labels come in English, Hindi, Gujarati, Spanish, French, Portuguese (Brazil) and Arabic
(`languages.ts`). Messages people write are shown as written. A reader can ask for a translation of one, and
that text comes from the translation service, not from these strings.

## Where strings live

- English is one module per area in `ns/`: `common`, `auth`, `chats`, `thread`, `info`, `calls`, `group-call`,
  `settings`, `setup`, `status`, `groups`, `media`, `meet`, `errors`, `notices`, `history`. Each exports `en`.
- Every other language is one module per area in `lang/<code>/` (`lang/hi/`, `lang/gu/`, `lang/es/`, `lang/fr/`,
  `lang/pt/`, `lang/ar/`), each exporting that language under its code, typed against the English file. A language's
  `lang/<code>/index.ts` lists its areas. Adding an area means adding it to `ns/`, to each `lang/<code>/`, and to
  each `index.ts` and the `ENGLISH` table in `index.ts`.
- Each language loads on its own: the browser gets the page's language with the page, English is always there,
  and the server loads all of them at start (`instrumentation.ts`). So a language's module is only downloaded when
  someone uses it.
- Keys are `namespace.area.key`: the namespace is the file name, and the rest is a flat key inside it
  (`"appearance.theme"` in `settings.ts` is `t("settings.appearance.theme")`). Use camelCase words and
  group by screen or sheet (`account.password.title`, `privacy.lastSeen`). `common` holds generic words
  only (Save, Cancel, Close…) and the date, presence and size pieces `format.ts` needs.

## Adding a string

1. Add it to `en` in the right namespace.
2. Run `npx tsc --noEmit`. It fails in every other language of that file until each has the key, and on
   any key that isn't in `en` (a typo).
3. Add the translations. Write what a native speaker would say on that screen, not word for word.
   Keep product terms consistent with what's already in the file.

## Using it

```tsx
import { useI18n, useT, useFormat } from "./i18n";

const t = useT();
t("common.save");
t("auth.field.passwordHint", { min: 8 });           // "{min}" in the string
t("chats.unread", { count: n });                     // plural, see below

const f = useFormat();                               // dates, times, durations, sizes, counts
f.listTime(chat.lastAt); f.callDuration(s); f.bytes(n); f.relative(5, "minute");

const { lang, dir, errorText, setLang } = useI18n();
```

- `t()` outside React: `import { t } from "@/lib/i18n"` and pass the language: `t(lang, "common.save")`.
- `lib/format.ts` functions take the language as their last argument; unconverted callers still get English.
- Interpolation is `{name}`. Numbers passed in are written the language's way. Don't build sentences by
  joining pieces: give translators the whole sentence with placeholders, since word order differs.
- Plurals: write `key_one` and `key_other` in `en`; call `t("ns.key", { count })`. The form is picked with
  `Intl.PluralRules`. Languages with more forms may add `key_zero`, `key_two`, `key_few`, `key_many`
  (Arabic should); anything missing falls back to `key_other`.
- Dates: always through `useFormat()`. Put `suppressHydrationWarning` on the element that shows a date or
  time, as the existing screens do: the server and the browser can format one differently (time zone,
  ICU version).

## What must be translated

Every string a person can see or hear: text, buttons, headings, `aria-label`, `placeholder`, `title`,
`alt`, toasts, confirmations, empty states, notifications. Not translated: the name Parley, people's names,
usernames, message text, codes the person copies.

## Errors from the server

Servers return codes, not sentences. In a server action or the engine:

```ts
import { failure } from "@/lib/i18n/errors";
return failure("auth.handleTaken");                    // errors.auth.handleTaken
return failure("auth.tooManyAttempts", { count: 15 }); // with values
```

`failure()` also fills `error` with the English text, so screens not yet converted keep working. On the
client show `errorText(res)` from `useI18n()`: it uses `errors.<code>` in the person's language, and the
English text only when there is no code. Keep the refusal itself in state (not its text), so it follows a
language change. Add each new code to `ns/errors.ts` under its area.

## Lines the server writes into chats

"Ada added Ben", "You changed the group name to …" and the other system lines are saved as a notice, not
as words: `meta.notice = { key, vars }`, with the key in `ns/notices.ts` (`lib/notices.ts`). In the engine:

```ts
systemMessage(chatId, actor, { key: "renamed", vars: { who: "Ada", name: "Book club" } });
lineFor(base, actor, viewer, (you) => (you ? { key: "renamedYou", vars: { name } } : { key: "renamed", vars: { who, name } }));
```

The message's `body` keeps the English, for copies that can't read the key. Screens draw a system message
with `systemText(m, lang)`, which falls back to the body for lines saved before notices existed. Give the
person who did it their own key (`…You`), since "You" changes the whole sentence in most languages. A list
of names goes in as an array and is joined the reader's way. Only the server writes notices: `cleanMeta`
drops one sent from a browser.

Words the server writes for one person alone (a message they send, their export) use that person's
language: `t(lang, …)` with the account's setting.

## Right to left (Arabic)

`<html dir>` is set from the language, so flex rows and text already mirror. In converted code:

- Use logical classes: `ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`/`text-end`,
  `rounded-s-`/`rounded-e-`, `border-s`/`border-e`. Never `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`,
  `text-left`, `text-right` for anything that should follow reading direction.
- Arrows and chevrons that mean "back" or "forward" flip: `<IconButton mirror …>` or `rtl:-scale-x-100`
  on the icon. Icons without a direction (close, search, phone) don't.
- Motion with an x offset (slides, swipes, the switch knob) multiplies by -1 when `dir === "rtl"`.
- Text in a fixed direction inside a sentence (usernames, codes, numbers with dashes) gets `dir="ltr"`
  or `<bdi>`.

## Checking

1. `npx tsc --noEmit` and `npm run lint` pass. A missing or misspelt key is a type error.
2. Look at the screen in Arabic and in Hindi (Settings → Appearance → Language, or the row of languages
   on the welcome screen), on a phone width and a desktop width. Take screenshots and look for:
   English left behind, layout still left to right in Arabic, clipped Devanagari (it is taller than
   Latin), and long translations (French, Portuguese) overflowing buttons.
3. Run `e2e/language.mjs`, and add checks for the screens you converted.
