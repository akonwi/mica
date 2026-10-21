// Collection recipes: data table, toolbar, pagination, bottom navigation,
// stat grid. Native elements carrying mica's documented hooks; every part
// takes `as` (a router Link for page numbers, say). Server-component safe;
// TableScroll loads table.js through a client island.
//
// Flags on native rows and cells stay plain attributes, as in the docs:
// `data-selected` on a tr, `data-table-sticky` (+ --table-sticky-offset)
// on th/td. Data operations — sorting, selection, paging — are the app's.

import type { HostProps, Style } from "./internal/types.js";
import { part } from "./internal/part.js";
import { cx } from "./internal/cx.js";
import { MicaModule } from "./internal/modules.js";
import type { ComponentProps } from "react";

// --- Data table ------------------------------------------------------

export const DataTable = part("DataTable", "section", { "data-data-table": "" });
export const TableHeading = part("TableHeading", "header", { "data-table-heading": "" });
export const TableToolbar = part("TableToolbar", "div", { "data-table-toolbar": "" });
export const TableFilters = part("TableFilters", "form", { "data-table-filters": "" });
/** A label wrapping the search input; expands to fill the filter row. */
export const TableSearch = part("TableSearch", "label", { "data-table-search": "" });
/** Selection actions; set `hidden` until the app has a selection. Give it an aria-label. */
export const TableSelection = part("TableSelection", "div", { "data-table-selection": "" }, { role: "group" });
export const TableClear = part("TableClear", "button", { "data-table-clear": "" }, { type: "button" });

export type TableScrollProps = HostProps;
/**
 * Horizontal scroll container: exactly one TableRegion child. Loads table.js
 * for scroll-edge indicators; scrolling works without it. Set
 * `--table-min-width` via style.
 */
export function TableScroll(props: TableScrollProps) {
  return (
    <>
      {/* table.js marks overflow edges with data-m-* attributes once it
          loads, possibly before a later boundary hydrates. */}
      <m-table-scroll suppressHydrationWarning {...props} />
      <MicaModule name="table" />
    </>
  );
}

/** The focusable scroll region. Give it an aria-label. `data-state` (compact state mode) is a plain attribute. */
export const TableRegion = part("TableRegion", "div", { "data-table-region": "" }, { role: "region", tabIndex: 0 });
export const Table = part("Table", "table", { "data-table": "" });
/** Secondary cell text with visual ellipsis. */
export const TableDescription = part("TableDescription", "span", { "data-table-description": "" });
/** A full-width state cell (empty, no matches, failure). Set colSpan to the visible column count. */
export const TableStateCell = part("TableStateCell", "td", { "data-table-state": "" });

// --- Pagination ------------------------------------------------------

export const TableFooter = part("TableFooter", "footer", { "data-table-footer": "" });
export const PageMeta = part("PageMeta", "div", { "data-page-meta": "" });
/** A label wrapping the rows-per-page select. */
export const PageSize = part("PageSize", "label", { "data-page-size": "" });
/** Page navigation. Give it an aria-label. */
export const Pagination = part("Pagination", "nav", { "data-pagination": "" });
/** A page link; mark the current one with aria-current="page". Pass `as` for a router link. */
export const PageNumber = part("PageNumber", "a", { "data-page-number": "" });
export const PageEllipsis = part("PageEllipsis", "span", { "data-page-ellipsis": "" }, { "aria-hidden": true });
/** Compact page position ("Page 1 of 6"); its presence lets numbers hide when space is tight. */
export const PageStatus = part("PageStatus", "span", { "data-page-status": "" });

// --- Bottom navigation -----------------------------------------------
// Icons: put data-bottom-icon (and aria-hidden) on your svg inside a link.

/** Native links; mark the current page with aria-current="page". Give it an aria-label. */
export const BottomNav = part("BottomNav", "nav", { "data-bottom-nav": "" });

// --- Stat grid -------------------------------------------------------
// Each Stat holds one dt and one dd; the dd's first child is the value.

type Native<T extends "dl" | "div"> = Omit<ComponentProps<T>, "style"> & { style?: Style };

export function StatGrid({ className, ...props }: Native<"dl">) {
  return <dl {...props} className={cx("stat-grid", className)} />;
}

export function Stat({ className, ...props }: Native<"div">) {
  return <div {...props} className={cx("stat", className)} />;
}
