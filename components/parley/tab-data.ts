"use client";

// What a tab shows from the server (Communities' directory, Connect's suggestions and requests), asked for once the app has
// settled (provider.tsx) and kept for the visit, so a tab opened for the first time draws its list at once rather than a
// spinner, and then reads it again. One answer per key; a second ask while one is on its way shares it.
import { discoverCommunities, meetPeople, meetRequests } from "@/app/actions";

type Entry = { value?: unknown; promise?: Promise<unknown> };
const store = new Map<string, Entry>();

export function peekTab<T>(key: string): T | undefined {
  return store.get(key)?.value as T | undefined;
}

export function keepTab<T>(key: string, value: T) {
  store.set(key, { value });
}

export function askTab<T>(key: string, run: () => Promise<T>): Promise<T> {
  const had = store.get(key);
  if (had?.promise) return had.promise as Promise<T>;
  const promise = run().then(
    (value) => {
      store.set(key, { value });
      return value;
    },
    (err: unknown) => {
      store.set(key, { value: had?.value });
      throw err;
    },
  );
  store.set(key, { value: had?.value, promise });
  return promise;
}

export const COMMUNITIES_KEY = "communities";
export const MEET_REQUESTS_KEY = "meet-requests";
export const meetKey = (scope: string, interest?: string) => `meet|${scope}|${interest ?? ""}`;

// `meet`: whether Meet people is set up, so there are suggestions to ask for.
export function warmTabs(meet: boolean) {
  void askTab(COMMUNITIES_KEY, () => discoverCommunities()).catch(() => undefined);
  if (!meet) return;
  void askTab(meetKey("all"), () => meetPeople("all")).catch(() => undefined);
  void askTab(MEET_REQUESTS_KEY, () => meetRequests()).catch(() => undefined);
}
