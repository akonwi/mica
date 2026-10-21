"use client";
// Shared machinery for components whose open state lives in a native
// element (<dialog>, [popover], <details>). The element is the source of
// truth for what the user did; React state is the source of truth for
// what the app wants. useNativeOpen reconciles the two:
//
//   - user acts natively (invoker command, Esc, light dismiss, summary
//     click, form method=dialog) → the change is reported once through
//     onOpenChange;
//   - app changes `open` → the element is driven through its own API
//     (showModal/close, showPopover/hidePopover, details.open);
//   - a controlled parent that rejects a change (keeps `open`) wins: the
//     element is driven back on the next commit;
//   - changes the hook itself made are never echoed back as reports;
//   - a user who acted before hydration is adopted, not overridden.

import { useCallback, useEffect, useReducer, useRef, useState, type Ref, type RefCallback, type RefObject } from "react";

export type OpenIO<E extends HTMLElement> = {
  read(el: E): boolean;
  write(el: E, open: boolean): void;
  /** Call `changed` after any change to the element's open state. Returns cleanup. */
  subscribe(el: E, changed: () => void): () => void;
  /**
   * Whether server HTML already reflects the initial state (details renders
   * `open`; dialog and popover can't). If so, any mismatch at hydration is
   * the user's doing and is adopted.
   */
  ssrReflectsState: boolean;
};

export function useNativeOpen<E extends HTMLElement>(
  ref: RefObject<E | null>,
  open: boolean,
  report: (open: boolean) => void,
  io: OpenIO<E>,
): void {
  const openRef = useRef(open);
  openRef.current = open;
  const reportRef = useRef(report);
  reportRef.current = report;
  const [tick, bump] = useReducer((n: number) => n + 1, 0);
  const mounted = useRef(false);
  // The commit in which we adopted the user's pre-hydration state. StrictMode
  // re-runs effects with the same closure; without this, the re-run would
  // write the stale `open` and close (then reopen) what the user opened.
  const adopted = useRef<{ open: boolean; tick: number } | null>(null);
  // Writes this frame. If the platform keeps undoing them — e.g. two items
  // of an exclusive <details> group both controlled open — stop fighting
  // until the app asks for something different.
  const writes = useRef<{ count: number; frame: number; tripped: boolean | null }>({ count: 0, frame: 0, tripped: null });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return io.subscribe(el, () => {
      const now = io.read(el);
      if (now !== openRef.current) {
        reportRef.current(now);
        bump(); // re-reconcile even if a controlled parent doesn't re-render
      }
    });
  }, [ref, io]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const now = io.read(el);
    if (!mounted.current) {
      mounted.current = true;
      // Before hydration the user may already have acted: an invoker
      // opened a dialog, a summary toggled. Adopt that; don't undo it.
      if (now !== open && (io.ssrReflectsState || now)) {
        adopted.current = { open, tick };
        reportRef.current(now);
        bump();
        return;
      }
    }
    if (adopted.current) {
      if (adopted.current.open === open && adopted.current.tick === tick) return; // StrictMode re-run
      adopted.current = null;
    }
    if (now === open) return;
    const budget = writes.current;
    if (budget.tripped !== null) {
      if (budget.tripped === open) return;
      budget.tripped = null; // a new intent; try again
    }
    if (budget.frame === 0) {
      budget.frame = requestAnimationFrame(() => {
        budget.count = 0;
        budget.frame = 0;
      });
    }
    if (++budget.count > MAX_WRITES_PER_FRAME) {
      budget.tripped = open;
      console.error(
        "mica: an element keeps undoing its controlled open state (e.g. two items of an exclusive Accordion both controlled open — control the Accordion's value instead). Leaving it as the browser set it.",
        el,
      );
      return;
    }
    io.write(el, open);
  }, [ref, io, open, tick]);
}

const MAX_WRITES_PER_FRAME = 8;

/** Controlled when `value` is defined; otherwise internal state seeded by `defaultValue`. */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const controlled = value !== undefined;
  const wasControlled = useRef(controlled);
  if (wasControlled.current !== controlled) {
    wasControlled.current = controlled;
    console.error(
      `mica: a component switched from ${controlled ? "uncontrolled to controlled" : "controlled to uncontrolled"}. Pass a defined value for its whole lifetime, or never.`,
    );
  }
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );
  return [controlled ? value : internal, set];
}

/** One ref callback that feeds a local ref and the caller's ref. */
export function useMergedRef<E>(local: RefObject<E | null>, external: Ref<E> | undefined): RefCallback<E> {
  return useCallback(
    (node: E | null) => {
      local.current = node;
      if (typeof external === "function") {
        const cleanup = external(node);
        return () => {
          local.current = null;
          if (typeof cleanup === "function") cleanup();
          else external(null);
        };
      }
      if (external) external.current = node;
      return () => {
        local.current = null;
        if (external && typeof external !== "function") external.current = null;
      };
    },
    [local, external],
  );
}
