// Shared by the example apps: the demo controls each page offers (not
// part of what the examples teach).
import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * The "Dark theme" checkbox: checked when the OS prefers dark (known only
 * in the browser, so after hydration); changing it forces the scheme.
 */
export function useDarkToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(matchMedia("(prefers-color-scheme: dark)").matches), []);
  return {
    checked: dark,
    onChange: (event: { target: { checked: boolean } }) => {
      setDark(event.target.checked);
      document.documentElement.style.colorScheme = event.target.checked ? "dark" : "light";
    },
  };
}

/** A boolean attribute on <body> that the page's CSS reads (data-narrow…). */
export function useBodyFlag(name: string, initial = false) {
  const [on, setOn] = useState(initial);
  useEffect(() => { document.body.toggleAttribute(name, on); }, [name, on]);
  return [on, setOn] as const;
}

/**
 * A preview the docs page drives by postMessage ({type, …options}). The
 * page posts on the frame's load, which can come before hydration's
 * effects, so the channel listens from the moment the bundle runs: create
 * it at module scope and read it with usePreview.
 */
export function previewChannel<T extends object>(type: string, initial: () => T) {
  if (typeof window === "undefined") return { type, get: (): T | null => null, subscribe: () => () => {} };
  let options: T | null = null;
  const listeners = new Set<() => void>();
  addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.data?.type !== type) return;
    options = event.data;
    for (const listener of listeners) listener();
  });
  return {
    type,
    // Until the page posts, the frame's own URL decides (?variant=…).
    get: (): T | null => (options ??= initial()),
    subscribe: (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); },
  };
}

/** The channel's latest options; `server` during SSR and hydration. */
export function usePreview<T extends object>(channel: ReturnType<typeof previewChannel<T>>, server: T): T {
  return useSyncExternalStore(channel.subscribe, () => channel.get() ?? server, () => server);
}
