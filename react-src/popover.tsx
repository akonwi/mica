"use client";
// Popover: a native [popover] panel opened by a popovertarget invoker.
//
//   <Popover>                          provider only — owns id and open state
//     <PopoverTrigger>Menu</PopoverTrigger>
//     <PopoverMenu>                    div[popover].menu
//       <PopoverClose>Edit</PopoverClose>
//       <hr />
//       <PopoverClose data-variant="danger">Delete</PopoverClose>
//     </PopoverMenu>
//   </Popover>
//
// Invokers, light dismiss, Esc, and anchoring are the browser's; they work
// from server HTML before hydration. Changes are reported through
// onOpenChange via the native toggle event — which, per spec, is async and
// coalesced: a close and reopen within one task report nothing, because
// nothing changed. Tooltips need no component:
// put data-tip (plus an accessible name) on any element.

import { createContext, createElement, use, useId, useRef, type ComponentProps, type ReactNode, type Ref } from "react";
import type { Style } from "./internal/types.js";
import { cx } from "./internal/cx.js";
import { useControllable, useMergedRef, useNativeOpen, type OpenIO } from "./internal/open-state.js";
import { usePending } from "./internal/pending.js";

type PopoverContext = { id: string; open: boolean; setOpen: (open: boolean) => void };
const PopoverContext = createContext<PopoverContext | null>(null);

export function usePopover(part: string): PopoverContext {
  const popover = use(PopoverContext);
  if (!popover) throw new Error(`${part} must be rendered inside <Popover>.`);
  return popover;
}

export type PopoverProps = {
  /** Id of the panel. Generated when omitted. */
  id?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
};
export function Popover({ id, open, defaultOpen = false, onOpenChange, children }: PopoverProps) {
  const autoId = useId();
  const [current, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  return <PopoverContext value={{ id: id ?? autoId, open: current, setOpen }}>{children}</PopoverContext>;
}

type Native<T extends "button" | "div"> = Omit<ComponentProps<T>, "style"> & { style?: Style };

/** Toggles the panel: a native invoker (`popovertarget`). */
export function PopoverTrigger(props: Omit<Native<"button">, "popoverTarget">) {
  const { id } = usePopover("PopoverTrigger");
  return <button type="button" {...props} popoverTarget={id} />;
}

/** Hides the panel when activated (`popovertargetaction="hide"`); for menu items and close buttons. */
export function PopoverClose(props: Omit<Native<"button">, "popoverTarget" | "popoverTargetAction">) {
  const { id } = usePopover("PopoverClose");
  return <button type="button" {...props} popoverTarget={id} popoverTargetAction="hide" />;
}

const popoverIO: OpenIO<HTMLElement> = {
  read: (el) => el.matches(":popover-open"),
  write: (el, open) => (open ? el.showPopover() : el.hidePopover()),
  subscribe: (el, changed) => {
    el.addEventListener("toggle", changed);
    return () => el.removeEventListener("toggle", changed);
  },
  ssrReflectsState: false,
};

export type PopoverContentProps = Omit<Native<"div">, "id" | "popover"> & {
  /** Native popover state. `manual` panels skip light dismiss. */
  popover?: "auto" | "manual" | "hint";
};
/**
 * Internal: any element as the popover surface (div, m-menu), with open
 * state synced through useNativeOpen. Not exported from the package.
 */
export function PopoverSurface({
  tag = "div",
  part = "PopoverContent",
  ref,
  popover = "auto",
  ...props
}: PopoverContentProps & { tag?: "div" | "m-menu"; part?: string }) {
  const ctx = usePopover(part);
  const local = useRef<HTMLElement>(null);
  const merged = useMergedRef(local, ref as Ref<HTMLElement>);
  useNativeOpen(local, ctx.open, ctx.setOpen, popoverIO);
  // menu.js enhances m-menu; it waits for hydration (see internal/pending).
  const pending = usePending();
  return createElement(tag, { ...props, ...(tag === "m-menu" ? pending : {}), ref: merged, popover, id: ctx.id });
}

/** The panel: a native [popover] in the top layer, anchored to its trigger. */
export function PopoverContent(props: PopoverContentProps) {
  return <PopoverSurface {...props} />;
}

/** A panel with menu layout (`[popover].menu`): a column of buttons or links, hr separators. */
export function PopoverMenu({ className, ...props }: PopoverContentProps) {
  return <PopoverContent {...props} className={cx("menu", className)} />;
}
