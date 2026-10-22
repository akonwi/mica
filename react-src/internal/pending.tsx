"use client";
// The hydration gate. Enhancement modules upgrade every matching element
// in the document the moment they are defined, including server markup
// React hasn't hydrated yet (a Suspense boundary that streams in after the
// module loaded). A module that moves nodes or writes attributes there
// makes hydration fail and React rebuilds the boundary, losing state and
// focus.
//
// So an enhanced host carries `data-m-pending` while React is hydrating
// it, and the modules wait until the attribute is gone. The server
// snapshot says "pending"; the client snapshot doesn't. React renders the
// server value during SSR and hydration, then re-renders with the client
// value right after hydrating, removing the attribute. A client-only
// mount never renders it.

import { createElement, useSyncExternalStore, type ReactElement } from "react";

const subscribe = () => () => {};

/** Spread onto an enhanced module's host element. */
export function usePending(): { "data-m-pending"?: "" } {
  const hydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  return hydrating ? { "data-m-pending": "" } : {};
}

/** An enhanced host for server-safe components (which can't use hooks). */
export function PendingHost({ tag, ...props }: { tag: string } & Record<string, unknown>): ReactElement {
  return createElement(tag, { ...props, ...usePending() });
}
