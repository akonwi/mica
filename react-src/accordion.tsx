"use client";
// Accordion: native <details>/<summary> disclosures.
//
//   <Accordion exclusive value={section} onValueChange={setSection}>
//     <AccordionItem value="access">        <details name>
//       <AccordionSummary>Is it accessible?</AccordionSummary>
//       <p>Yes.</p>
//     </AccordionItem>
//   </Accordion>
//
// Exclusivity is native (`name` groups details); toggling, keyboard, and
// find-in-page reveal are the browser's.
//
// State: an exclusive group's state is one value — which item is open — so
// it lives on the Accordion (`value`/`defaultValue`/`onValueChange`, null
// when none), and items with a `value` follow it. Items can't fight over
// who's open. Independent items (no `exclusive`) each take
// `open`/`defaultOpen`/`onOpenChange`. AccordionItem also works on its own.

import { createContext, use, useId, useRef, type ComponentProps, type ReactNode } from "react";
import type { Style } from "./internal/types.js";
import { useControllable, useMergedRef, useNativeOpen, type OpenIO } from "./internal/open-state.js";

type Group = {
  name?: string;
  /** Present only for an exclusive group: the open item's value, or null. */
  value?: { current: string | null; set: (value: string | null) => void; latest: { current: string | null } };
};
const AccordionContext = createContext<Group>({});

export type AccordionProps = {
  /** Only one item open at a time, via a generated shared `name`. */
  exclusive?: boolean;
  /** Explicit shared name (implies exclusive). */
  name?: string;
  /** Exclusive groups: the open item's value, or null for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  children?: ReactNode;
};
export function Accordion({ exclusive, name, value, defaultValue = null, onValueChange, children }: AccordionProps) {
  const autoName = useId();
  const groupName = name ?? (exclusive ? autoName : undefined);
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  // Native exclusivity closes the old item and opens the new one as two
  // separate toggle events, in either order. `latest` is updated
  // synchronously, so a close report from an item that's no longer the
  // open one is ignored instead of clearing the new selection.
  const latest = useRef(current);
  latest.current = current;
  const set = (next: string | null) => {
    latest.current = next;
    setCurrent(next);
  };
  return (
    <AccordionContext value={{ name: groupName, value: groupName ? { current, set, latest } : undefined }}>
      {children}
    </AccordionContext>
  );
}

const detailsIO: OpenIO<HTMLDetailsElement> = {
  read: (el) => el.open,
  write: (el, open) => {
    el.open = open;
  },
  subscribe: (el, changed) => {
    el.addEventListener("toggle", changed);
    return () => el.removeEventListener("toggle", changed);
  },
  ssrReflectsState: true, // server HTML carries `open`
};

export type AccordionItemProps = Omit<ComponentProps<"details">, "open" | "style" | "onToggle"> & {
  style?: Style;
  /** Identifies the item within an exclusive Accordion's value. */
  value?: string;
  /** Independent items only; exclusive groups are controlled on the Accordion. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};
export function AccordionItem({ ref, value, open, defaultOpen = false, onOpenChange, name, ...props }: AccordionItemProps) {
  const group = use(AccordionContext);
  const byGroup = group.value && value !== undefined ? group.value : undefined;
  const [own, setOwn] = useControllable(byGroup ? undefined : open, defaultOpen, onOpenChange);
  const current = byGroup ? byGroup.current === value : own;
  const report = byGroup
    ? (next: boolean) => {
        if (next) byGroup.set(value!);
        else if (byGroup.latest.current === value) byGroup.set(null);
      }
    : setOwn;
  const local = useRef<HTMLDetailsElement>(null);
  const merged = useMergedRef(local, ref);
  useNativeOpen(local, current, report, detailsIO);
  // `open` is rendered once for server HTML; after that the element owns
  // it and useNativeOpen drives changes, so React never fights the user. A
  // toggle before hydration leaves `open` differing from what React
  // rendered; that state is adopted, so the difference is expected.
  const initial = useRef(current).current;
  return <details suppressHydrationWarning {...props} ref={merged} name={name ?? group.name} open={initial} />;
}

export function AccordionSummary(props: Omit<ComponentProps<"summary">, "style"> & { style?: Style }) {
  return <summary {...props} />;
}
