"use client";
// Sidebar shell: <m-sidebar-layout> enhanced by sidebar.js (loaded on the client).
//
//   <SidebarLayout sidebarId="app-sidebar">
//     <Sidebar dialogLabel="Workspace navigation">
//       <header role="presentation">
//         <SidebarItem href="/">Your app</SidebarItem>
//         <SidebarClose aria-label="Close navigation">×</SidebarClose>
//       </header>
//       <nav aria-label="Workspace">…</nav>
//     </Sidebar>
//     <SidebarMain>
//       <header><SidebarToggle aria-label="Toggle navigation">Navigation</SidebarToggle></header>
//       <main>…</main>
//     </SidebarMain>
//   </SidebarLayout>
//
// The layout wires toggles to the panel by `sidebarId`. sidebar.js owns
// the state (mobile modal, icon rail, remembered preference); React hears
// it through m-on-toggle and drives it through the element's
// open/close/toggle. On mobile the module makes the panel itself a modal
// in place (attributes only, nothing moves), so Sidebar and SidebarMain
// may render conditionally: the layout re-enhances when either changes.

import { createContext, use, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { HostProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { useMergedRef } from "./internal/open-state.js";
import { usePending } from "./internal/pending.js";

type LayoutElement = HTMLElement & { open?(): void; close?(): void; toggle?(): void };

/** Reported by sidebar.js: whether the panel is expanded (mobile: the modal panel is open), and in which mode. */
export type SidebarState = { expanded: boolean; mobile: boolean };

type SidebarContext = {
  sidebarId: string;
  state: SidebarState | null;
  actions: { open(): void; close(): void; toggle(): void };
};
const SidebarContext = createContext<SidebarContext | null>(null);

function useSidebarContext(part: string): SidebarContext {
  const ctx = use(SidebarContext);
  if (!ctx) throw new Error(`${part} must be rendered inside <SidebarLayout>.`);
  return ctx;
}

export type SidebarLayoutProps = HostProps<
  VocabProps<"m-sidebar-layout"> & {
    /** The panel's id: wires the toggles, and names the remembered collapse preference — keep it stable across pages. */
    sidebarId: string;
    /** Every change of expanded state or mode, and once when the module first resolves it. */
    onToggle?: (state: SidebarState) => void;
    children?: ReactNode;
  }
>;
export function SidebarLayout({ sidebarId, onToggle, ref, children, ...props }: SidebarLayoutProps) {
  const layout = useRef<LayoutElement>(null);
  const merged = useMergedRef(layout, ref);
  const [state, setState] = useState<SidebarState | null>(null);
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  // A layout effect: sidebar.js reports its first state in a microtask
  // after connecting, which precedes passive effects of a non-urgent render.
  useLayoutEffect(() => {
    const el = layout.current;
    if (!el) return;
    const report = (event: Event) => {
      if (event.target !== el) return;
      const { expanded, mobile } = (event as CustomEvent<SidebarState>).detail;
      setState({ expanded, mobile });
      onToggleRef.current?.({ expanded, mobile });
    };
    el.addEventListener("m-on-toggle", report);
    return () => el.removeEventListener("m-on-toggle", report);
  }, []);

  const actions = useMemo(
    () => ({
      open: () => layout.current?.open?.(),
      close: () => layout.current?.close?.(),
      toggle: () => layout.current?.toggle?.(),
    }),
    [],
  );
  const ctx = useMemo(() => ({ sidebarId, state, actions }), [sidebarId, state, actions]);

  return (
    <SidebarContext value={ctx}>
      <m-sidebar-layout {...props} {...usePending()} ref={merged}>
        {children}
      </m-sidebar-layout>
      <MicaModule name="sidebar" />
    </SidebarContext>
  );
}

export type SidebarProps = HostProps<
  VocabProps<"m-sidebar"> & {
    /** Accessible name of the panel when it is a modal on mobile, e.g. "Workspace navigation". */
    dialogLabel: string;
    children?: ReactNode;
  }
>;
/** The panel. Contains an optional header/footer and a named native nav. */
export function Sidebar({ dialogLabel, ...props }: SidebarProps) {
  const { sidebarId } = useSidebarContext("Sidebar");
  return <m-sidebar {...props} dialog-label={dialogLabel} id={sidebarId} />;
}

/** Opens the mobile panel or toggles the desktop rail. Anywhere in SidebarMain; give it a stable accessible name. */
export function SidebarToggle(props: Omit<ComponentProps<"button">, "style"> & { style?: Style }) {
  const { sidebarId } = useSidebarContext("SidebarToggle");
  // aria-controls is the layout's to wire (it wins over a passed one); TS
  // can't forbid hyphenated JSX attributes. sidebar.js manages
  // aria-expanded (and aria-disabled when the rail is unavailable).
  return <button type="button" {...props} data-sidebar-toggle="" aria-controls={sidebarId} />;
}

/**
 * The sidebar's state and actions, for anything inside SidebarLayout.
 * `state` is null until sidebar.js has enhanced the layout.
 */
export function useSidebar(): { state: SidebarState | null; open(): void; close(): void; toggle(): void } {
  const { state, actions } = useSidebarContext("useSidebar");
  return { state, ...actions };
}
