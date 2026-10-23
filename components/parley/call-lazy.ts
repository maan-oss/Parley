"use client";

// Stand-ins for the call controllers (call-controller.ts, group-call-controller.ts), so opening Parley doesn't load the
// code of calls: the WebRTC and media server logic, the camera and its effects. A stand-in has the controller's shape.
// It shows the idle view and keeps its listeners until the real controller is there, and it loads the real one the
// first time something needs it: a call event from the server, or the person starting or joining a call. Calls made
// before then wait, and run in the order they were made once it has loaded. Settings passed on before any call
// (`quiet`) are kept for it without loading anything. The code is also fetched once the app has been idle a while, so
// a call that rings later starts at once.

type AnyFn = (...args: unknown[]) => unknown;

export function lazyController<T extends object>(load: () => Promise<T>, idleView: unknown, quiet: readonly string[]): { controller: T; preload: () => Promise<unknown> } {
  let real: T | null = null;
  let loading: Promise<T> | null = null;
  const queue: { name: string; args: unknown[]; done?: (value: unknown) => void; fail?: (err: unknown) => void }[] = [];
  const listeners = new Map<() => void, (() => void) | null>();
  const bound = new Map<PropertyKey, unknown>();

  const ensure = (): Promise<T> =>
    (loading ??= load().then(
      (c) => {
        real = c;
        // Listeners first, so what the queued calls change reaches every screen.
        for (const fn of listeners.keys()) listeners.set(fn, (c as unknown as { subscribe: (fn: () => void) => () => void }).subscribe(fn));
        for (const call of queue.splice(0)) {
          try {
            call.done?.((c as unknown as Record<string, AnyFn>)[call.name](...call.args));
          } catch (err) {
            call.fail?.(err);
          }
        }
        for (const fn of listeners.keys()) fn();
        return c;
      },
      (err) => {
        // A failed load (the network went) is tried again by the next call that needs it.
        loading = null;
        for (const call of queue.splice(0).filter((q) => q.fail)) call.fail!(err);
        throw err;
      },
    ));

  const getView = () => (real ? (real as unknown as { getView: () => unknown }).getView() : idleView);
  const subscribe = (fn: () => void) => {
    listeners.set(fn, real ? (real as unknown as { subscribe: (fn: () => void) => () => void }).subscribe(fn) : null);
    return () => {
      listeners.get(fn)?.();
      listeners.delete(fn);
    };
  };

  const controller = new Proxy({} as T, {
    get(_target, name) {
      if (name === "getView") return getView;
      if (name === "subscribe") return subscribe;
      // Not a thenable, and nothing for tools that look an object over.
      if (typeof name !== "string" || name === "then" || name === "toJSON" || name === "constructor" || name.startsWith("$$") || name.startsWith("@@")) return undefined;
      if (real) {
        const value = (real as unknown as Record<string, unknown>)[name];
        if (typeof value !== "function") return value;
        if (!bound.has(name)) bound.set(name, (...args: unknown[]) => ((real as unknown as Record<string, AnyFn>)[name])(...args));
        return bound.get(name);
      }
      if (!bound.has(name)) {
        bound.set(name, (...args: unknown[]) => {
          if (real) return (real as unknown as Record<string, AnyFn>)[name](...args);
          if (quiet.includes(name)) {
            // A setting: kept for the controller, replacing an earlier value of the same one.
            const at = queue.findIndex((q) => q.name === name && !q.done);
            if (at >= 0) queue.splice(at, 1);
            queue.push({ name, args });
            return undefined;
          }
          return new Promise((done, fail) => {
            queue.push({ name, args, done, fail });
            void ensure().catch(() => {});
          });
        });
      }
      return bound.get(name);
    },
  });

  return { controller, preload: () => ensure() };
}
