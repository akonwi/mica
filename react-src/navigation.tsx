// Header and sidebar parts: documented hook attributes on elements of the
// author's choosing. Server-safe (no hooks). The pieces that wire ids and
// state live in header.tsx and sidebar.tsx.

import { part } from "./internal/part.js";

// --- header ----------------------------------------------------------

/** The brand link (`data-brand`); stays visible when the nav collapses. */
export const HeaderBrand = part("HeaderBrand", "a", { "data-brand": "" });
/** Actions beside the nav (`data-actions`); hidden in the compact menu layout. */
export const HeaderActions = part("HeaderActions", "div", { "data-actions": "" });
/** A navigation group's panel (`data-nav-panel`), after its native summary. */
export const NavigationPanel = part("NavigationPanel", "div", { "data-nav-panel": "" });

// --- sidebar ---------------------------------------------------------

/** The main surface (`data-sidebar-main`): toolbar and page content. */
export const SidebarMain = part("SidebarMain", "div", { "data-sidebar-main": "" });
/** A sidebar link, button, or summary (`data-sidebar-item`). A link by default. */
export const SidebarItem = part("SidebarItem", "a", { "data-sidebar-item": "" });
/** The item's icon-rail visual (`data-sidebar-icon`). Decorative by default (aria-hidden). */
export const SidebarIcon = part("SidebarIcon", "span", { "data-sidebar-icon": "" }, { "aria-hidden": true });
/** The item's text (`data-sidebar-label`); hidden in the icon rail. */
export const SidebarLabel = part("SidebarLabel", "span", { "data-sidebar-label": "" });
/** Count or metadata at the item's end (`data-sidebar-badge`). */
export const SidebarBadge = part("SidebarBadge", "span", { "data-sidebar-badge": "" });
/** Disclosure indicator (`data-sidebar-chevron`). Decorative by default (aria-hidden). */
export const SidebarChevron = part("SidebarChevron", "span", { "data-sidebar-chevron": "" }, { "aria-hidden": true });
/** Nested links after a summary (`data-sidebar-subnav`). */
export const SidebarSubnav = part("SidebarSubnav", "div", { "data-sidebar-subnav": "" });
/** The mobile close button (`data-sidebar-close`) in the sidebar header. Give it an accessible name. */
export const SidebarClose = part("SidebarClose", "button", { "data-sidebar-close": "" }, { type: "button" });
