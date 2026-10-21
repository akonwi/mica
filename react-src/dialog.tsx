"use client";
// Dialog and drawer: a native <dialog> opened with showModal().
//
//   <Dialog>                         provider only — owns id and open state
//     <DialogTrigger>Open</DialogTrigger>
//     <DialogContent>                <dialog>
//       <DialogDismiss aria-label="Close">✕</DialogDismiss>
//       <header><h2>Title</h2><p>Description</p></header>
//       <p>Body</p>
//       <footer><form method="dialog">…</form></footer>
//     </DialogContent>
//   </Dialog>
//
// Triggers and close buttons are native invoker commands (commandfor /
// command), so they work from server HTML before hydration; invoker.js
// shims browsers without them. Esc, form method="dialog", and commands
// are all reported through onOpenChange. Header, body, and footer are the
// documented native anatomy — write them as plain elements.

import { createContext, use, useId, useRef, type ComponentProps, type ReactNode } from "react";
import type { Style } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { cx } from "./internal/cx.js";
import { useControllable, useMergedRef, useNativeOpen, type OpenIO } from "./internal/open-state.js";

type DialogContext = { id: string; open: boolean; setOpen: (open: boolean) => void };
const DialogContext = createContext<DialogContext | null>(null);

function useDialog(part: string): DialogContext {
  const dialog = use(DialogContext);
  if (!dialog) throw new Error(`${part} must be rendered inside <Dialog>.`);
  return dialog;
}

export type DialogProps = {
  /** Id of the <dialog>. Generated when omitted. */
  id?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
};
export function Dialog({ id, open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const autoId = useId();
  const [current, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  return <DialogContext value={{ id: id ?? autoId, open: current, setOpen }}>{children}</DialogContext>;
}

type Native<T extends "button" | "dialog"> = Omit<ComponentProps<T>, "style"> & { style?: Style };
const command = (id: string, name: "show-modal" | "close") => ({ commandfor: id, command: name }) as {};

/** Opens the dialog: a native invoker (`command="show-modal"`). */
export function DialogTrigger(props: Native<"button">) {
  const { id } = useDialog("DialogTrigger");
  return (
    <>
      <button type="button" {...props} {...command(id, "show-modal")} />
      <MicaModule name="invoker" />
    </>
  );
}

/** Closes the dialog: a native invoker (`command="close"`). Use anywhere inside it, e.g. a footer Cancel. */
export function DialogClose(props: Native<"button">) {
  const { id } = useDialog("DialogClose");
  return (
    <>
      <button type="button" {...props} {...command(id, "close")} />
      <MicaModule name="invoker" />
    </>
  );
}

/** The corner dismiss control (`button.close`), a direct child of the content. Give it an accessible name. */
export function DialogDismiss({ className, ...props }: Native<"button">) {
  return <DialogClose {...props} className={cx("close", className)} />;
}

const dialogIO: OpenIO<HTMLDialogElement> = {
  read: (el) => el.open,
  write: (el, open) => (open ? el.showModal() : el.close()),
  subscribe: (el, changed) => {
    const observer = new MutationObserver(changed);
    observer.observe(el, { attributes: true, attributeFilter: ["open"] });
    return () => observer.disconnect();
  },
  ssrReflectsState: false, // a server-rendered `open` would be non-modal
};

export type DialogContentProps = Omit<Native<"dialog">, "open" | "id">;

function DialogElement({ ref, extra, ...props }: DialogContentProps & { extra?: {} }) {
  const dialog = useDialog("DialogContent");
  const local = useRef<HTMLDialogElement>(null);
  const merged = useMergedRef(local, ref);
  useNativeOpen(local, dialog.open, dialog.setOpen, dialogIO);
  // An invoker can open the dialog from server HTML before hydration; React
  // then sees an `open` it didn't render. useNativeOpen adopts that state, so
  // the attribute difference is expected (React leaves it in place).
  return <dialog suppressHydrationWarning {...props} {...extra} ref={merged} id={dialog.id} />;
}

/** The modal: a native <dialog>, opened with showModal() in the top layer. */
export function DialogContent(props: DialogContentProps) {
  return <DialogElement {...props} />;
}

export type DrawerContentProps = DialogContentProps & {
  /** Set false when your app manages on-screen-keyboard positioning itself. */
  avoidKeyboard?: boolean;
};
/**
 * A dialog presented as a desktop side sheet and mobile bottom sheet
 * (`dialog[data-drawer]`). Loads drawer.js on the client for swipe-to-dismiss,
 * keyboard avoidance, and a managed scrim.
 */
export function DrawerContent({ avoidKeyboard, ...props }: DrawerContentProps) {
  const extra = { "data-drawer": "", "data-avoid-keyboard": avoidKeyboard === false ? "false" : undefined };
  return (
    <>
      <DialogElement {...props} extra={extra} />
      <MicaModule name="drawer" />
    </>
  );
}
