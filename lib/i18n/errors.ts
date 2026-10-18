// Errors cross from the server to the browser as codes. The server fails with failure("auth.handleTaken");
// the browser shows errors.auth.handleTaken in the person's language (errorText in components/parley/i18n.tsx).
// `error` still carries the English text, for screens that haven't been converted yet.

import { t, type KeyIn } from "./index";
import type { Vars } from "./types";

export type ErrorCode = KeyIn<"errors">;

export interface Failure {
  ok: false;
  error: string;
  code?: ErrorCode;
  vars?: Vars;
}

export function failure(code: ErrorCode, vars?: Vars): Failure {
  return vars ? { ok: false, error: t("en", `errors.${code}`, vars), code, vars } : { ok: false, error: t("en", `errors.${code}`), code };
}

// A request that can't reach the server throws instead of answering. This turns the throw into a network failure, so a
// form can show it and stop being busy, rather than waiting on an answer that won't come.
export function answered<T>(request: () => Promise<T>): Promise<T | Failure> {
  return request().catch(() => failure("network"));
}
