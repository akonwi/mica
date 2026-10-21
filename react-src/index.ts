// @akonwi/mica/react — React components for mica.
//
// An adapter, not a second implementation: every component renders the
// same documented markup as plain mica and leaves behavior to the
// browser and mica's enhancement modules. Import mica.css yourself.
//
// Server modules are re-exported with `export *`; "use client" modules
// are re-exported by name, which every RSC bundler handles.

export * from "./layout.js";
export * from "./content.js";
export * from "./controls.js";
export * from "./field.js";
export * from "./recipes.js";

export { Checkbox, Segmented, SegmentedOption } from "./choice.js";
export type { CheckboxProps, SegmentedProps, SegmentedOptionProps } from "./choice.js";
export { Dialog, DialogTrigger, DialogClose, DialogDismiss, DialogContent, DrawerContent } from "./dialog.js";
export type { DialogProps, DialogContentProps, DrawerContentProps } from "./dialog.js";
export { Popover, PopoverTrigger, PopoverClose, PopoverContent, PopoverMenu } from "./popover.js";
export type { PopoverProps, PopoverContentProps } from "./popover.js";
export { Accordion, AccordionItem, AccordionSummary } from "./accordion.js";
export type { AccordionProps, AccordionItemProps } from "./accordion.js";

export { MicaModule, useMicaModule, type MicaModuleName } from "./internal/modules.js";
export type { HostProps, PartProps, Style } from "./internal/types.js";
