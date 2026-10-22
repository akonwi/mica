"use client";
// Tabs: <m-tabs> enhanced by tabs.js (loaded on the client).
//
//   <Tabs defaultValue="account" variant="underline">
//     <TabsList aria-label="Settings">
//       <Tab value="account">Account</Tab>
//       <Tab value="password">Password</Tab>
//     </TabsList>
//     <TabsPanel value="account">…</TabsPanel>
//     <TabsPanel value="password">…</TabsPanel>
//   </Tabs>
//
// Tabs pair with panels by value (generated ids + aria-controls). The
// custom element owns selection, roving focus, and keyboard; React drives
// it through select() and hears the user through m-on-change. Before the
// module loads, every panel renders in order — complete, readable content.

import { createContext, use, useEffect, useId, useLayoutEffect, useReducer, useRef, type ComponentProps, type ReactNode } from "react";
import type { HostProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { usePending } from "./internal/pending.js";
import { useControllable, useMergedRef } from "./internal/open-state.js";

type TabsElement = HTMLElement & { selectedIndex?: number; select?: (index: number) => void };

type TabsContext = { base: string; value: string | undefined };
const TabsContext = createContext<TabsContext | null>(null);

function useTabs(part: string): TabsContext {
  const tabs = use(TabsContext);
  if (!tabs) throw new Error(`${part} must be rendered inside <Tabs>.`);
  return tabs;
}

const tabId = (base: string, value: string) => `${base}-tab-${encodeURIComponent(value)}`;
const panelId = (base: string, value: string) => `${base}-panel-${encodeURIComponent(value)}`;

export type TabsProps = HostProps<
  VocabProps<"m-tabs"> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    children?: ReactNode;
  }
>;
export function Tabs({ value, defaultValue, onValueChange, ref, children, ...props }: TabsProps) {
  const base = useId();
  const [current, setCurrent] = useControllable<string | undefined>(value, defaultValue, (v) => v !== undefined && onValueChange?.(v));
  const local = useRef<TabsElement>(null);
  const merged = useMergedRef(local, ref);
  const currentRef = useRef(current);
  currentRef.current = current;
  // Forces a commit (and so a reconcile) when nothing React-side changed.
  const [, bump] = useReducer((n: number) => n + 1, 0);

  const buttons = (el: Element) => [...el.querySelectorAll<HTMLButtonElement>(":scope > nav button")];
  const prefix = `${base}-tab-`;

  // The user chose a tab (click or keys) → report it.
  useEffect(() => {
    const el = local.current;
    if (!el) return;
    const onChange = (event: Event) => {
      if (event.target !== el) return; // a nested m-tabs bubbles its own
      const id = buttons(el)[(event as CustomEvent<{ index: number }>).detail.index]?.id ?? "";
      if (!id.startsWith(prefix)) return;
      const next = decodeURIComponent(id.slice(prefix.length));
      if (next !== currentRef.current) {
        setCurrent(next);
        bump(); // a controlled parent may reject; reconcile either way
      }
    };
    el.addEventListener("m-on-change", onChange);
    // A value set before tabs.js registered applies once it does.
    customElements.whenDefined("m-tabs").then(bump);
    return () => el.removeEventListener("m-on-change", onChange);
  }, [prefix, setCurrent]);

  // The app's value → the element, on every commit: the value may change
  // with the tabs themselves (a tab added and selected at once), or name a
  // tab that only appears later. A layout effect, so the enhancement's
  // default first tab never paints over the value: tabs.js enhances
  // synchronously during the commit that connects it (client render) or
  // drops `data-m-pending` (hydration), and this runs before paint.
  useLayoutEffect(() => {
    const el = local.current;
    if (!el || current === undefined || typeof el.select !== "function") return;
    const index = buttons(el).findIndex((b) => b.id === tabId(base, current));
    if (index !== -1 && index !== el.selectedIndex) el.select(index);
  });

  return (
    <TabsContext value={{ base, value: current }}>
      {/* tabs.js waits for hydration (data-m-pending), so React never
          hydrates over its roles, aria-*, tabindex, or panel `hidden`. */}
      <m-tabs {...props} {...usePending()} ref={merged}>
        {children}
      </m-tabs>
      <MicaModule name="tabs" />
    </TabsContext>
  );
}

type Native<T extends "nav" | "button" | "section"> = Omit<ComponentProps<T>, "style"> & { style?: Style };

/** The tab rail (a direct nav). Give it an aria-label. */
export function TabsList(props: Native<"nav">) {
  return <nav {...props} />;
}

export type TabProps = Omit<Native<"button">, "value" | "id"> & { value: string };
export function Tab({ value, ...props }: TabProps) {
  const tabs = useTabs("Tab");
  // No `selected` attribute: React treats `selected` as an <option>
  // property and never writes it on a button in client renders. Tabs
  // selects value/defaultValue through the element once tabs.js registers.
  return (
    <button
      type="button"
      {...props}
      id={tabId(tabs.base, value)}
      aria-controls={panelId(tabs.base, value)}
    />
  );
}

export type TabsPanelProps = Omit<Native<"section">, "id"> & { value: string };
export function TabsPanel({ value, ...props }: TabsPanelProps) {
  const tabs = useTabs("TabsPanel");
  return <section {...props} id={panelId(tabs.base, value)} />;
}
