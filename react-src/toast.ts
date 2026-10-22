"use client";
// useToast(): show an <m-toast> through toast.js.
//
//   const toast = useToast();
//   <button onClick={() => toast("Saved", { variant: "success" })}>Save</button>
//
// The hook loads toast.js after mount, so the first toast isn't held up by
// the import; the module owns the stack, timers, and cleanup (no provider:
// there's no shared state to hold). The returned function is stable.

import { useEffect } from "react";
import { loadMicaModule } from "./internal/loaders.js";

export type ToastOptions = {
  description?: string;
  variant?: "success" | "warning" | "danger";
  /** Auto-dismiss delay in ms; 0 keeps it until dismissed. */
  duration?: number;
};

/** Create, show, and resolve with an <m-toast>. */
export type ShowToast = (title: string, options?: ToastOptions) => Promise<HTMLElement>;

const show: ShowToast = async (title, options) => {
  if (typeof document === "undefined") throw new Error("mica: toasts show in the browser, not during server rendering.");
  const { toast } = await loadMicaModule("toast");
  return toast(title, options);
};

export function useToast(): ShowToast {
  useEffect(() => { void loadMicaModule("toast"); }, []);
  return show;
}
