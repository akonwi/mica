// toast(): show an <m-toast> through toast.js, loaded on first use.
//
// Safe to import anywhere, including server-rendered modules: toast.js
// defines a custom element, so it's only imported when toast() is first
// called (in the browser). Same signature as toast.js's own export.

import { loadMicaModule } from "./internal/loaders.js";

export type ToastOptions = {
  description?: string;
  variant?: "success" | "warning" | "danger";
  /** Auto-dismiss delay in ms. */
  duration?: number;
};

/** Create, show, and resolve with an <m-toast>. Browser only. */
export async function toast(title: string, options?: ToastOptions): Promise<HTMLElement> {
  if (typeof document === "undefined") throw new Error("mica: toast() runs in the browser, not during server rendering.");
  const { toast: show } = await loadMicaModule("toast");
  return show(title, options);
}
