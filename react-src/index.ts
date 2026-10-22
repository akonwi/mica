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
export * from "./command.js";
export * from "./breadcrumbs.js";
export * from "./toast.js";
export * from "./navigation.js";

export { Checkbox, Segmented, SegmentedOption } from "./choice.js";
export type { CheckboxProps, SegmentedProps, SegmentedOptionProps } from "./choice.js";
export { Dialog, DialogTrigger, DialogClose, DialogDismiss, DialogContent, DrawerContent } from "./dialog.js";
export type { DialogProps, DialogContentProps, DrawerContentProps } from "./dialog.js";
export { Popover, PopoverTrigger, PopoverClose, PopoverContent, PopoverMenu } from "./popover.js";
export type { PopoverProps, PopoverContentProps } from "./popover.js";
export { Accordion, AccordionItem, AccordionSummary } from "./accordion.js";
export type { AccordionProps, AccordionItemProps } from "./accordion.js";

export { Tabs, TabsList, Tab, TabsPanel } from "./tabs.js";
export type { TabsProps, TabProps, TabsPanelProps } from "./tabs.js";
export { Menu, MenuBack, MenuHeading, ContextMenuTarget } from "./menu.js";
export type { MenuProps } from "./menu.js";
export { Combobox, ComboboxInput, ComboboxOptions } from "./combobox.js";
export type { ComboboxProps, ComboboxOption } from "./combobox.js";
export { Header, HeaderNav, NavigationMenu, HeaderMenuButton } from "./header.js";
export type { HeaderProps } from "./header.js";
export { SidebarLayout, Sidebar, SidebarToggle, useSidebar } from "./sidebar.js";
export type { SidebarLayoutProps, SidebarState } from "./sidebar.js";

export { MicaModule, useMicaModule, type MicaModuleName } from "./internal/modules.js";
export type { HostProps, PartProps, Style } from "./internal/types.js";
