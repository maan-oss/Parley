// A namespace's English strings: flat keys ("signIn.title") to text. Plural strings come in pairs,
// "key_one" and "key_other", and are looked up as "key" with a `count`.
export type Messages = Record<string, string>;

// Plural forms some languages need beyond English's "one" and "other" (Arabic uses all of them).
// They're optional: a language without one falls back to its "_other" string.
type ExtraPluralForm = "zero" | "two" | "few" | "many";
type ExtraPlurals<K> = K extends `${infer Base}_other` ? `${Base}_${ExtraPluralForm}` : never;

// Another language's strings for a namespace: every English key, no more (a misspelt key is an error),
// plus the optional extra plural forms for each plural key.
export type Translation<E extends Messages> = { readonly [K in keyof E]: string } & {
  readonly [K in ExtraPlurals<keyof E & string>]?: string;
};

// One language's strings for every namespace, typed against the English catalogue. A namespace or key left out
// is a type error (lib/i18n/lang/<code>/index.ts builds it).
export type Dictionary<C extends Record<string, Messages>> = { readonly [N in keyof C]: Translation<C[N]> };

// "signIn.title" for a plain key; "unread" for the pair "unread_one" / "unread_other".
export type BaseKey<K extends string> = K extends `${infer Base}_${"one" | "other"}` ? Base : K;

// Values for {name} placeholders. Numbers are written in the language's own digits.
export type Vars = Record<string, string | number>;
