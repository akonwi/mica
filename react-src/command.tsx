// Command palette: <m-command-palette> enhanced by command.js (loaded on
// the client): filtering, grouped results, active-descendant keyboard
// selection, native activation. Server-component safe.
//
//   <CommandPalette>
//     <header><CommandInput aria-label="Find a command" /></header>
//     <CommandList dividers aria-label="Commands">
//       <CommandGroup>
//         <h3>Workspace</h3>
//         <CommandItem keywords="add new" onClick={create}>Create project</CommandItem>
//         <CommandItem as="a" href="/settings">Settings</CommandItem>
//       </CommandGroup>
//     </CommandList>
//     <CommandEmpty>No matching commands.</CommandEmpty>
//   </CommandPalette>
//
// Items are native buttons and links that work without the module. Event
// handlers like onClick need a client component: a server component can't
// pass functions to elements (links and form actions work from either). To
// present it as a dialog, put it in a DialogContent (closedby="any").

import { createElement, type ComponentProps, type ElementType, type ReactElement } from "react";
import type { HostProps, PartProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { PendingHost } from "./internal/pending.js";

/** `filter="manual"`: the app filters (e.g. server search); the module only presents. */
export type CommandPaletteProps = HostProps<VocabProps<"m-command-palette">>;
export function CommandPalette(props: CommandPaletteProps) {
  return (
    <>
      {/* A client host: command.js waits while React hydrates it. */}
      <PendingHost tag="m-command-palette" {...props} />
      <MicaModule name="command" />
    </>
  );
}

/** The search field. Hidden until the module enhances the palette (no search without it). */
export function CommandInput(props: Omit<ComponentProps<"input">, "style"> & { style?: Style }) {
  return <input hidden {...props} data-command-input="" />;
}

export type CommandListProps = HostProps<VocabProps<"m-command-list">>;
export function CommandList(props: CommandListProps) {
  return <m-command-list {...props} />;
}

/** A group: its first heading names it. */
export function CommandGroup(props: HostProps) {
  return <m-command-group {...props} />;
}

export type CommandItemProps<T extends ElementType = "button"> = PartProps<T> & {
  /** Extra words that match this item when filtering. */
  keywords?: string;
};
/** A native button (default) or link (`as="a"`, or a router Link). */
export function CommandItem<T extends ElementType = "button">({ as, keywords, ...props }: CommandItemProps<T>): ReactElement {
  const element = as ?? "button";
  return createElement(element, {
    ...(element === "button" ? { type: "button" } : {}),
    ...props,
    "data-keywords": keywords,
    "data-command-item": "",
  });
}

/** Shown when nothing matches. */
export function CommandEmpty(props: Omit<ComponentProps<"p">, "style"> & { style?: Style }) {
  return <p role="status" hidden {...props} data-command-empty="" />;
}
