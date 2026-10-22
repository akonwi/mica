"use client";
// Action menu: <m-menu popover> enhanced by menu.js (loaded on the client).
//
//   <Popover>
//     <PopoverTrigger>More</PopoverTrigger>
//     <Menu align="end" aria-label="File actions">
//       <button type="button">Open file</button>
//       <Popover>                                   a submenu
//         <PopoverTrigger>Reassign ›</PopoverTrigger>
//         <Menu aria-label="Reassign to">
//           <MenuBack>← Back</MenuBack>
//           <button type="button">Alex Morgan</button>
//         </Menu>
//       </Popover>
//       <hr />
//       <button disabled>Download original</button>
//     </Menu>
//   </Popover>
//
// A Menu is a popover surface: open state, invokers, and onOpenChange come
// from the surrounding Popover. Items are native buttons and links; the
// module adds menu roles, roving focus, typeahead, submenus, and context
// invocation (ContextMenuTarget).

import type { ComponentProps, ElementType, ReactElement } from "react";
import { createElement } from "react";
import type { PartProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { PopoverSurface, usePopover, type PopoverContentProps } from "./popover.js";

/** `align="end"` aligns the panel to the trigger's end edge. */
export type MenuProps = PopoverContentProps & VocabProps<"m-menu">;
export function Menu(props: MenuProps) {
  return (
    <>
      <PopoverSurface {...props} tag="m-menu" part="Menu" />
      <MicaModule name="menu" />
    </>
  );
}

/** Returns to the parent menu (a submenu's first item). */
export function MenuBack(props: Omit<ComponentProps<"button">, "style"> & { style?: Style }) {
  return <button type="button" {...props} data-menu-back="" />;
}

/** A non-interactive group label inside a menu. */
export function MenuHeading<T extends ElementType = "p">({ as, ...props }: PartProps<T>): ReactElement {
  return createElement(as ?? "p", { ...props, "data-menu-heading": "" });
}

/**
 * Opens the surrounding Popover's menu on context click or long press at the
 * pointer (`data-context-menu`). Render it inside that <Popover>; keep a
 * visible trigger too, for keyboard users.
 */
export function ContextMenuTarget<T extends ElementType = "div">({ as, ...props }: PartProps<T>): ReactElement {
  const { id } = usePopover("ContextMenuTarget");
  return createElement(as ?? "div", { ...props, "data-context-menu": id });
}
