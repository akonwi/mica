#!/usr/bin/env bun
/**
 * Computed-style snapshot tests for mica.
 *
 * Feedback-loop Channel 0 (the automated deterministic probes): loads
 * demo.html in headless Chromium, resolves every design token and a
 * curated set of computed styles in BOTH color schemes, and writes
 * tools/snapshots/demo.json.
 *
 * First run: bun install && bunx playwright install chromium webkit
 *
 *   bun tools/snapshot.ts           # (re)write the baseline ("bless")
 *   bun tools/snapshot.ts --check   # diff against baseline; exit 1 on drift
 *
 * Baselines are committed; `git diff` is the regression report. They
 * include computed values and element-crop PNGs for drawn controls. Notes:
 *   - reduced-motion is emulated; under the preset's kill-switch EVERY
 *     element carries an `all 0.01ms` transition, so probes use a fresh
 *     element per read (a reused element reads stale mid-transition
 *     values, in oklab form).
 *   - the parse-error canary is a hard assert, not a snapshot entry.
 *   - baseline values can be font/platform-sensitive in places; the
 *     capture environment is recorded in snapshots/environment.json.
 */

import { chromium, webkit } from "playwright";
import type { Browser, Page } from "playwright";
import { join, dirname } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { release } from "node:os";
import { captureVisual } from "./snapshot-capture";
import { version as playwrightVersion } from "playwright/package.json";

const ROOT = dirname(import.meta.dir);
const BASELINE = join(import.meta.dir, "snapshots", "demo.json");

// ---------------------------------------------------------------- tokens
// Only declarations inside `@layer mica.tokens` are design tokens; custom
// properties elsewhere are scoped attribute-transport (--gap, --align…)
// that resolve to nothing on :root and are covered by element probes.
const css = await Bun.file(join(ROOT, "mica.css")).text();
function tokensLayer(source: string): string {
  const at = source.indexOf("@layer mica.tokens {");
  if (at < 0) throw new Error("mica.tokens layer not found");
  let depth = 0;
  for (let i = source.indexOf("{", at); i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}" && --depth === 0) return source.slice(at, i);
  }
  throw new Error("unbalanced braces in mica.tokens layer");
}
const names = [...new Set(tokensLayer(css).match(/--[a-z][a-z0-9-]*(?=\s*:)/g) ?? [])].sort();

function kindOf(name: string): "raw" | "color" | "length" {
  if (name.endsWith("-hue") || name.endsWith("-chroma")) return "raw";
  if (name === "--hue" || name === "--chroma") return "raw";
  // --measure is 60ch: font-dependent when resolved to px — keep as text
  if (name === "--measure" || name === "--check-glyph") return "raw";
  if (name === "--focus-ring-color") return "color";
  if (/^--(color|neutral|accent|danger|success|warn)-/.test(name)) return "color";
  if (/^--(space|size|radius|control)-/.test(name)) return "length";
  if (name === "--focus-ring-width" || name === "--focus-ring-offset") return "length";
  return "raw";
}

const TOKENS: Record<string, string> = Object.fromEntries(
  names.map((n) => [n, kindOf(n)]),
);

// ------------------------------------------------------------- elements
// [name, selector, properties] — stable, meaningful, curated. A missing
// selector snapshots as "MISSING": demo restructuring shows up as a diff
// instead of silently shrinking coverage.
const PROBES: [string, string, string[]][] = [
  ["combobox.shell", "m-combobox [data-combobox-popup]", ["background-color", "border-top-width", "padding-top", "inset-block-start"]],
  ["combobox.option", "m-combobox [role=option]", ["font-size", "padding-top", "border-radius"]],
  ["combobox.status", "#combobox-status [data-combobox-popup] > [data-combobox-status]", ["padding-top", "padding-left", "padding-right", "color"]],
  ["menu.shell", "#demo-action-menu", ["background-color", "border-top-width", "padding-top"]],
  ["menu.item", "#demo-action-menu > button", ["font-size", "min-height", "padding-left"]],
  ["menu.heading", "#demo-action-menu > [data-menu-heading]", ["font-size", "text-align"]],
  ["scrollbar", "#scrollbar-demo [role=region]", ["scrollbar-color", "scrollbar-width"]],
  ["header", "#header-demo m-header", ["display", "background-color", "border-bottom-color", "padding-top"]],
  ["header.end", "#demo-header-wide", ["display", "justify-content", "text-align"]],
  ["header.current", "#demo-header-wide > [aria-current]", ["color", "background-color", "font-weight"]],
  ["header.compact", "#demo-header-nav", ["display"]],
  ["header.trigger", '#header-demo button[data-menu]', ["display"]],
  ["sidebar", "#sidebar-demo m-sidebar", ["display", "flex-direction", "padding-top", "background-color", "border-right-width"]],
  ["table.shell", "#data-table-demo [data-data-table]", ["container-type", "background-color", "border-top-width"]],
  ["table.region", "#data-table-demo [data-table-region]", ["position", "overflow-x"]],
  ["table.native", "#data-table-demo table", ["table-layout", "border-collapse", "min-width"]],
  ["table.cell", "#data-table-demo td", ["padding-top", "font-size"]],
  ["table.selected", "#data-table-demo tr[data-selected] td", ["background-color"]],
  ["table.sort", "#data-table-narrow th[aria-sort] button", ["height", "min-height"]],
  ["table.filter.label", "#data-table-narrow [data-table-filters] > label:has(> select)", ["display", "flex-grow", "flex-basis"]],
  ["table.filter.select", "#data-table-narrow [data-table-filters] > label > select", ["width"]],
  ["pagination.nav", "#data-table-demo nav", ["display", "gap", "font-size"]],
  ["pagination.ellipsis", "#pagination-buttons [data-page-ellipsis]", ["color", "font-size"]],
  ["pagination.button", "#pagination-buttons > button:not([disabled]):not([aria-current])", ["height", "font-weight", "border-top-width", "border-radius", "background-color"]],
  ["pagination.button.disabled", "#pagination-buttons > button[disabled]", ["color", "opacity"]],
  ["pagination.page-size", "#data-table-demo [data-page-size] select", ["height", "font-size"]],
  ["pagination.current", '#data-table-demo [aria-current="page"]', ["background-color", "font-weight", "min-height"]],
  ["breadcrumbs.list", "#breadcrumbs-demo ol", ["display", "flex-wrap", "column-gap", "row-gap"]],
  ["breadcrumbs.link", "#breadcrumbs-demo a", ["color", "font-size", "text-decoration-line"]],
  ["breadcrumbs.current", '#breadcrumbs-demo [aria-current="page"]', ["color", "font-weight"]],
  ["breadcrumbs.item", "#breadcrumbs-demo li", ["margin-top", "margin-bottom"]],
  ["breadcrumbs.overflow.item", "#breadcrumbs-demo [data-breadcrumb-menu] li", ["margin-top", "margin-bottom"]],
  ["breadcrumbs.overflow.trigger", "#breadcrumbs-demo summary", ["display", "justify-content", "align-items", "width", "min-height", "font-size", "color"]],
  ["breadcrumbs.overflow.menu", "#breadcrumbs-demo [data-breadcrumb-menu]", ["font-size", "padding-top", "border-top-width", "background-color"]],
  ["breadcrumbs.overflow.link", "#breadcrumbs-demo [data-breadcrumb-menu] a", ["font-size", "min-height", "padding-top", "color"]],
  ["bottom.nav", "#bottom-navigation-demo nav", ["display", "gap", "padding-bottom", "border-top-width", "background-color"]],
  ["bottom.link", "#bottom-navigation-demo nav > a", ["display", "min-height", "font-size", "color"]],
  ["bottom.active", '#bottom-navigation-demo [aria-current="page"]', ["background-color", "font-weight", "border-top-width"]],
  ["navigation.summary", "#navigation-menu-demo summary", ["display", "color", "padding-top", "font-size"]],
  ["navigation.panel", "#navigation-menu-demo [data-nav-panel]", ["position", "background-color", "border-top-width", "padding-top"]],
  ["navigation.link", "#navigation-menu-demo [data-nav-panel] a", ["display", "font-size", "padding-top"]],
  ["sidebar.nav", "#sidebar-demo nav", ["overflow-y", "padding-top"]],
  ["sidebar.active", '#sidebar-demo [aria-current="page"]', ["color", "background-color", "font-weight", "box-shadow", "border-top-width"]],
  ["body", "body", ["background-color", "color", "font-family", "line-height"]],
  ["vstack", "m-vstack", ["display", "flex-direction", "row-gap", "align-items"]],
  ["hstack", "m-hstack", ["display", "align-items", "column-gap", "flex-wrap"]],
  ["hstack.wrap", "m-hstack[wrap]", ["flex-wrap"]],
  ["zstack", "m-zstack", ["display", "align-items", "justify-items"]],
  ["box", "m-box", ["padding-top"]],
  ["grid", "m-grid", ["display", "row-gap"]],
  ["sidecar", "m-sidecar", ["display", "flex-wrap", "column-gap"]],
  ["switcher", "m-switcher", ["display", "column-gap"]],
  ["reel", "m-reel", ["display", "overflow-x", "scroll-snap-type"]],
  ["frame.square", 'm-frame[ratio="square"]', ["aspect-ratio", "overflow"]],
  ["frame.img", "m-frame > img", ["object-fit"]],
  ["cover", "m-cover", ["display", "flex-direction", "padding-top", "row-gap"]],
  ["button", "button:not([class]):not([disabled])",
    ["background-color", "color", "border-top-color", "border-radius", "font-weight"]],
  ["button.primary", 'button[data-variant="primary"]', ["background-color", "color", "border-top-color"]],
  ["button.ghost", 'button[data-variant="ghost"]', ["background-color", "border-top-color"]],
  ["button.danger", 'button[data-variant="danger"]', ["background-color", "color"]],
  ["button.danger.disabled", 'button[data-variant="danger"][disabled]', ["background-color"]],
  ["button.small", 'button[data-size="small"]', ["font-size", "padding-left"]],
  ["input.text", 'input[type="text"]',
    ["background-color", "border-top-color", "font-size", "border-radius"]],
  ["textarea", "textarea", ["field-sizing", "background-color"]],
  ["checkbox", 'input[type="checkbox"]:not([role="switch"])',
    ["appearance", "inline-size", "block-size", "border-top-color", "border-radius"]],
  ["radio", 'input[type="radio"]', ["border-radius", "inline-size"]],
  ["switch", 'input[type="checkbox"][role="switch"]', ["inline-size", "block-size", "border-radius"]],
  ["segmented", "m-segmented", ["display", "border-top-color", "border-radius"]],
  ["segmented.checked", "m-segmented label:has(input:checked)",
    ["background-color", "color", "font-weight"]],
  ["segmented.disabled", "m-segmented label:has(input:disabled)",
    ["color", "cursor", "opacity"]],
  // the segment's own grid centering must beat the generic label:has(radio)
  // inline-flex rule (source order); it shows once segments get a width
  ["segmented.label", "m-segmented > label", ["display", "justify-items", "align-items"]],
  // checked + disabled keeps on-primary text over the primary fill
  ["segmented.checked-disabled", "m-segmented label:has(input:checked:disabled)",
    ["background-color", "color", "opacity"]],
  ["stepper", "m-stepper",
    ["display", "overflow-x", "border-top-color", "border-radius", "background-color"]],
  ["stepper.value", "m-stepper > :nth-child(2)",
    ["display", "overflow-x", "text-overflow", "background-color", "font-weight", "line-height"]],
  ["stepper.step", 'm-stepper > [data-step="previous"]',
    ["inline-size", "border-top-width", "border-radius", "background-color"]],
  ["stepper.reset", "m-stepper > [data-reset]",
    ["border-inline-start-color", "border-inline-start-width"]],
  ["stepper.no-reset.next", 'm-stepper:not(:has(> [data-reset])) > [data-step="next"]',
    ["border-start-end-radius", "border-end-end-radius"]],
  ["command.shell", "#command-demo m-command-palette", ["display", "background-color", "border-top-width"]],
  ["command.list", "#command-demo m-command-list", ["display", "overflow-y"]],
  ["command.item", "#command-demo [data-command-item]", ["display", "font-size", "background-color"]],
  ["command.divider", "#command-demo m-command-group + m-command-group", ["border-top-width"]],
  // text start edges: header + heading + footer line up with item labels
  ["command.header", "#command-demo m-command-palette > header", ["display", "padding-left", "padding-right"]],
  ["command.heading", "#command-demo m-command-group > h3", ["margin-left", "margin-top"]],
  ["command.footer", "#command-demo m-command-palette > footer", ["padding-left"]], // demo.html footer{} owns padding-block
  ["card.shell", "#card-list-demo m-card", ["display", "background-color", "border-top-width"]],
  ["card.header", "#card-list-demo m-card-header", ["display", "padding-left", "gap"]],
  ["card.body", "#card-list-demo m-card-body:not([flush])", ["display", "padding-left"]],
  ["card.flush", "#card-list-demo m-card-body[flush]", ["padding-left", "border-top-width"]],
  ["card.footer", "#card-list-demo m-card-footer", ["display", "flex-wrap", "border-top-width"]],
  ["card.header.link", "#card-list-demo m-card-header > a", ["font-size", "color"]],
  ["card.footer.link", "#card-list-demo m-card-footer > a", ["font-size", "color"]],
  ["card.header.button", "#card-actions m-card-header > button", ["background-color", "border-top-color", "font-size", "block-size", "margin-inline-end"]],
  ["card.footer.btn", "#card-actions m-card-footer > a.btn", ["font-size", "background-color", "text-decoration-line"]],
  ["link.prose", "#preset-link", ["color", "text-decoration-line", "text-decoration-color", "text-decoration-thickness", "text-underline-offset"]],
  ["link.muted", "#card-list-demo m-card-footer > p > a", ["color", "font-size", "text-decoration-color"]],
  ["callout.link", '#callout-demo [variant="warning"] [data-callout-actions] > a', ["color", "text-decoration-color"]],
  ["list.inset", "#card-list-demo ol", ["padding-left", "list-style-type"]],
  ["list.row", "#card-list-demo ol > li + li", ["display", "padding-top", "border-top-color", "margin-top", "margin-bottom"]],
  ["list.undivided", "#card-list-demo ul > li + li", ["border-top-color", "padding-top"]],
  ["list.avatar", "#list-people m-avatar", ["width", "height", "font-size", "color"]],
  ["list.bare-row", "#list-bare > li", ["font-size", "line-height", "overflow-wrap"]],
  ["list.bare-trailing", "#list-bare [data-list-trailing]", ["margin-inline-start"]],
  ["list.body-row", "#list-people > li", ["font-size", "line-height", "overflow-wrap"]],
  ["callout", "#callout-demo m-callout", ["display", "padding-top", "gap", "font-size", "background-color", "border-top-color"]],
  ["callout.success", '#callout-demo [variant="success"]', ["background-color", "border-top-color"]],
  ["callout.warning", '#callout-demo [variant="warning"]', ["background-color", "border-top-color"]],
  ["callout.danger", '#callout-demo [variant="danger"]', ["background-color", "border-top-color"]],
  ["callout.title", '#callout-demo [variant="warning"] [data-callout-title]', ["color", "font-size", "font-weight"]],
  // a p title gets the title's own --space-2xs, not the p + p gap;
  // body paragraphs keep --space-xs between them
  ["callout.p-title.next", "#callout-ptitle [data-callout-title] + p", ["margin-top"]],
  ["callout.p.p", "#callout-ptitle p:not([data-callout-title]) + p", ["margin-top"]],
  // an authored dismiss icon is sized, not stretched to the 2rem button
  ["callout.dismiss.icon", "#callout-dismiss [data-callout-dismiss] > svg", ["width", "height"]],
  ["badge", "m-badge:not([variant]):not([count])",
    ["display", "border-top-color", "color", "font-size", "border-radius"]],
  ["badge.primary", 'm-badge[variant="primary"]', ["background-color", "color", "border-top-color"]],
  ["badge.success", 'm-badge[variant="success"]', ["background-color", "color", "border-top-color"]],
  ["badge.warning", 'm-badge[variant="warning"]', ["background-color", "color", "border-top-color"]],
  ["badge.danger", 'm-badge[variant="danger"]', ["background-color", "color", "border-top-color"]],
  ["badge.count", "m-badge[count]", ["min-inline-size", "font-family"]],
  ["avatar.initials", "m-avatar:not([blobatar]):not(:has(> img))",
    ["display", "inline-size", "block-size", "background-color", "color", "font-size", "border-radius"]],
  ["avatar.image", "m-avatar > img",
    ["position", "inset-block-start", "inline-size", "block-size", "object-fit"]],
  ["avatar.blobatar", "m-avatar[blobatar]:not([contained])",
    ["inline-size", "block-size", "color", "border-radius"]],
  ["avatar.contained", "m-avatar[blobatar][contained]",
    ["inline-size", "block-size", "color", "border-radius"]],
  ["skeleton", "m-skeleton:not([style])",
    ["display", "inline-size", "block-size", "flex", "overflow-x", "border-radius", "background-color", "animation-name"]],
  ["skeleton.sized", "m-skeleton[style]",
    ["inline-size", "block-size", "border-radius"]],
  ["stat-grid", "dl.stat-grid",
    ["display", "flex-wrap", "gap", "padding", "border-top-width", "border-top-style", "border-top-color", "overflow-x", "border-radius", "background-color"]],
  ["stat-grid.stat", "dl.stat-grid > div.stat",
    ["display", "flex-direction", "flex", "gap", "min-inline-size", "padding", "background-color"]],
  ["stat-grid.term", "dl.stat-grid > div.stat > dt",
    ["color", "font-size", "font-weight", "line-height"]],
  ["stat-grid.description", "dl.stat-grid > div.stat > dd",
    ["display", "flex-direction", "flex", "gap", "margin-block-start", "margin-block-end"]],
  ["stat-grid.value", "dl.stat-grid > div.stat > dd > :first-child",
    ["color", "font-size", "font-weight", "font-variant-numeric", "line-height", "overflow-wrap"]],
  ["stat-grid.support", "dl.stat-grid > div.stat > dd > small",
    ["margin-block-start", "color", "font-size", "line-height"]],
  ["blockquote", "blockquote",
    ["margin-inline-start", "margin-inline-end", "border-inline-start-width", "border-inline-start-style", "border-inline-start-color", "padding-inline-start", "color"]],
  ["tabs.default.rail", "m-tabs:not([variant]) > nav",
    ["display", "gap", "padding", "border-block-end-width", "border-block-end-style", "border-radius", "background-color", "overflow-x", "scrollbar-width"]],
  ["tabs.default.selected", 'm-tabs:not([variant]) > nav > button[aria-selected="true"]',
    ["background-color", "color", "box-shadow", "border-radius", "padding-inline-start", "white-space"]],
  ["tabs.underline.rail", 'm-tabs[variant="underline"] > nav',
    ["display", "gap", "padding", "border-block-end-width", "border-block-end-style", "border-block-end-color", "border-radius", "background-color", "background-image", "background-position", "background-size", "overflow-x", "scrollbar-width"]],
  ["tabs.underline.selected", 'm-tabs[variant="underline"] > nav > button[aria-selected="true"]',
    ["background-color", "color", "box-shadow", "border-radius", "padding-inline-start", "padding-inline-end", "white-space"]],
  ["tabs.underline.last", 'm-tabs[variant="underline"] > nav > button:last-of-type',
    ["padding-inline-start", "padding-inline-end"]],
  // a11y primitives. These also stand in for the parse canary's blind
  // spot: they are the last rule block in mica.elements, after m-error.
  ["visually-hidden", "[data-visually-hidden]:not([data-visually-hidden=\"focusable\"])",
    ["position", "inline-size", "block-size", "overflow", "clip-path", "white-space"]],
  ["visually-hidden.focusable", '[data-visually-hidden="focusable"]',
    ["position", "inline-size", "clip-path"]],
  // a disabled m-field dims its sibling label + helper (fieldset recipe);
  // an enabled one keeps full-strength text
  ["field.disabled", "m-field:has(> #f-handle)", ["color"]],
  ["field.disabled.label", "m-field:has(> #f-handle) > label", ["color", "cursor"]],
  ["field.label", "m-field:has(> #f-email) > label", ["color", "cursor"]],
  ["select", "select", ["appearance", "background-color", "border-top-color"]],
  // options inherit the picker's color (UA default: CanvasText), even closed
  ["select.option", "#f-role option", ["color"]],
  ["progress", "progress", ["block-size", "inline-size"]],
  ["dialog", "dialog", ["background-color", "border-top-color", "border-radius"]],
  ["popover", "[popover]", ["background-color", "border-top-color"]],
  // aria-disabled menu items dim like :disabled (links have no :disabled)
  ["popover.menu.aria-disabled", '#demo-menu > button[aria-disabled="true"]', ["opacity", "background-color", "color"]],
  ["popover.menu.aria-disabled.link", '#demo-menu > a[aria-disabled="true"]', ["opacity", "background-color", "color"]],
  ["toast", "m-toast:not([variant])",
    ["inline-size", "max-inline-size", "padding-top", "padding-right"]],
  // variants carry a status glyph and indent for it; the edge stays neutral
  ["toast.success", 'm-toast[variant="success"]',
    ["padding-inline-start", "border-inline-start-color", "border-inline-start-width"]],
  ["details", "details", ["border-top-color"]],
  ["details.stacked", 'details[name="demo-faq"]', ["margin-bottom", "border-bottom-width"]],
  ["link", "a[href]", ["color", "text-decoration-line"]],
  ["code", "code", ["font-family", "background-color"]],
  ["h1", "h1", ["margin-block-start", "margin-block-end", "line-height"]],
  ["table", "table", ["border-collapse"]],
  // checked-state grammar (static — demo has checked + unchecked instances)
  ["checkbox.checked", 'input[type="checkbox"]:not([role="switch"]):checked',
    ["background-color", "border-top-color"]],
  ["radio.checked", 'input[type="radio"]:checked', ["background-color"]],
  // disabled radios stay unselected-looking whether or not their group has a
  // selection (a radio matches :indeterminate when its group is empty)
  ["radio.disabled", 'input[type="radio"][name="demo-r"]:disabled',
    ["background-color", "border-top-color"]],
  ["radio.disabled.empty-group", 'input[type="radio"][name="demo-r-none"]:disabled',
    ["background-color", "border-top-color"]],
  ["switch.checked", 'input[type="checkbox"][role="switch"]:checked', ["background-color"]],
];

// -------------------------------------------------------- state probes
// Interactive states the static manifest can't see: hover, focus ring,
// open dialog (+ ::backdrop), open popover. Driven with real Playwright
// interactions per scheme; results land under `states` in the baseline.
const HOVER_PROBES: [string, string, string[]][] = [
  ["button.hover", "button:not([class]):not([disabled])", ["background-color"]],
  ["button.primary.hover", 'button[data-variant="primary"]:not([disabled])', ["background-color"]],
  ["button.danger.hover", 'button[data-variant="danger"]:not([disabled])', ["background-color"]],
  ["link.hover", "#preset-link", ["color", "text-decoration-color"]],
  ["card.header.button.hover", "#card-actions m-card-header > button", ["background-color"]],
  ["pagination.button.hover", "#pagination-buttons > button:not([disabled]):not([aria-current])", ["background-color"]],
  ["stepper.step.hover", 'm-stepper > [data-step="previous"]', ["background-color"]],
  ["table.sticky.hover", "#data-table-narrow tbody tr:first-child > [data-table-sticky]", ["background-color", "position"]],
  ["table.state.hover", "#data-table-narrow tbody tr:has(> [data-table-state])", ["background-color"]],
  ["table.loading.hover", '#data-table-narrow tbody tr[aria-hidden="true"]', ["background-color"]],
  ["tabs.underline.hover", 'm-tabs[variant="underline"] > nav > button:not([aria-selected="true"])',
    ["background-color", "color"]],
];

// -------------------------------------------------------- visual probes
// Pixels ONLY where computed styles lie (vendor pseudos, drawn glyphs).
// Small element crops: reviewable diffs, few-KB baselines. Everything
// else stays computed-style — see the Storybook assessment rationale.
// Crops run in BOTH engines (chromium + webkit): engines disagree about
// exactly this territory — the iOS check-glyph bug shipped because the
// visual channel was Chromium-only. WebKit baselines carry a `.webkit`
// suffix; the JSON probes stay Chromium-only (cross-engine computed-style
// serialization is noise, not signal).
const VISUAL_PROBES: [string, string][] = [
  ["progress", "progress"],
  ["meter", "meter"],
  ["select", "select"],
  ["checkbox.checked", 'input[type="checkbox"]:not([role="switch"]):checked'],
  ["checkbox.unchecked", 'input[type="checkbox"]:not([role="switch"]):not(:checked):not([disabled])'],
  ["radio.checked", 'input[type="radio"]:checked'],
  ["switch.checked", 'input[type="checkbox"][role="switch"]:checked'],
  ["switch.unchecked", 'input[type="checkbox"][role="switch"]:not(:checked):not([disabled])'],
  ["avatar.blobatar", "m-avatar[blobatar]:not([contained])"],
  ["avatar.contained", "m-avatar[blobatar][contained]"],
  // computed text-overflow reads "ellipsis" even when none is drawn (a grid
  // value's anonymous item ignores it), so the truncation is pixel-checked
  ["stepper.truncate", "#stepper-truncate"],
];
const VISUAL_DIR = join(import.meta.dir, "snapshots", "visual");

// The variant glyph is a masked ::before — drawn, so pixels. Opens the
// success toast (closed popovers don't render), crops it, closes it.
// captureVisual needs normal flow; the toast is fixed to the corner,
// which lands on whole pixels at the fixed viewport, so crop it directly
// once two consecutive frames agree.
async function captureToastGlyph(page: Page, key: string) {
  const toast = page.locator("#demo-toast-ok");
  await page.evaluate(() => (document.getElementById("demo-toast-ok") as any)?.showPopover());
  await page.waitForTimeout(100);
  try {
    let previous = await toast.screenshot({ animations: "disabled" });
    for (let attempt = 0; attempt < 3; attempt++) {
      const current = await toast.screenshot({ animations: "disabled" });
      if (previous.equals(current)) return void visuals.set(key, current);
      previous = current;
    }
    throw new Error(`Visual capture did not settle: ${key}`);
  } finally {
    await page.evaluate(() => (document.getElementById("demo-toast-ok") as any)?.hidePopover());
  }
}

// Theme coverage catches inner glyphs that ignore the radius token.
async function captureRoundedControls(page: Page, scheme: string, suffix = "") {
  const original = await page.locator("html").getAttribute("style");
  try {
    await page.locator("html").evaluate(el => el.style.setProperty("--radius-sm", "9999px"));
    for (const [name, selector] of VISUAL_PROBES.filter(([name]) => /^(checkbox|radio|switch)\./.test(name))) {
      visuals.set(`${name}.rounded.${scheme}${suffix}`, await captureVisual(page.locator(selector).first()));
    }
  } finally {
    await page.locator("html").evaluate((el, style) => {
      if (style === null) el.removeAttribute("style"); else el.setAttribute("style", style);
    }, original);
  }
}

// runs in the browser
function collectInPage([tokens, probes]: [Record<string, string>, [string, string, string[]][]]) {
  const out: any = { tokens: {}, elements: {} };
  // One FRESH element per token — see file header for why.
  for (const [name, kind] of Object.entries(tokens)) {
    if (kind === "raw") {
      out.tokens[name] = getComputedStyle(document.documentElement)
        .getPropertyValue(name).trim();
      continue;
    }
    const el = document.createElement("div");
    document.body.append(el);
    if (kind === "color") {
      el.style.color = `var(${name})`;
      out.tokens[name] = getComputedStyle(el).color;
    } else {
      el.style.width = `var(${name})`;
      out.tokens[name] = getComputedStyle(el).width;
    }
    el.remove();
  }
  for (const [name, selector, props] of probes) {
    const el = document.querySelector(selector);
    if (!el) { out.elements[name] = "MISSING"; continue; }
    const cs = getComputedStyle(el);
    out.elements[name] = Object.fromEntries(
      props.map((p) => [p, cs.getPropertyValue(p)]));
  }
  // parse-error canary: hard assert, not a snapshot entry
  const c = document.createElement("m-error");
  document.body.append(c);
  out.canary = getComputedStyle(c).display;
  c.remove();
  return out;
}

// --------------------------------------------------------------- server
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    const file = Bun.file(join(ROOT, path === "/" ? "demo.html" : path.slice(1)));
    if (!(await file.exists())) return new Response("not found", { status: 404 });
    return new Response(file, { headers: { "Cache-Control": "no-store" } });
  },
});

// --------------------------------------------------------------- collect
const url = `http://127.0.0.1:${server.port}/demo.html`;

async function assertTabsOverflowRuntime(browser: Browser, engine: string) {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    for (const direction of ["ltr", "rtl"] as const) {
      const ctx = await browser.newContext({
        viewport: { width: 351, height: 740 },
        colorScheme: "light",
        reducedMotion,
      });
      try {
        const page = await ctx.newPage();
        const resp = await page.goto(url, { waitUntil: "load" });
        if (!resp?.ok())
          throw new Error(`demo.html: HTTP ${resp?.status()} (${engine} tabs runtime)`);
        const state = await page.evaluate(async ([direction, reducedMotion]) => {
          // A rail with room for its tabs must not overflow. WebKit sized
          // the shrink-to-fit rail from each marker's content width plus
          // its -16px margin (ignoring flex-basis), so every rail came out
          // 32px short and tabs.js kept an end marker over clipped tabs.
          const roomy = document.querySelector("m-tabs:not([variant]) > nav") as HTMLElement;
          const shortRailFits = roomy.scrollWidth - roomy.clientWidth <= 1 &&
            Number(getComputedStyle(roomy, "::after").opacity) < 0.001;
          const component = document.querySelector('m-tabs[variant="underline"]')!;
          component.setAttribute("dir", direction);
          const rail = component.querySelector(":scope > nav") as HTMLElement;
          const enhancedScrollbar = getComputedStyle(rail).scrollbarWidth;
          rail.removeAttribute("role");
          const fallbackScrollbar = getComputedStyle(rail).scrollbarWidth;
          rail.setAttribute("role", "tablist");
          const tabs = () => [...rail.querySelectorAll("button")] as HTMLElement[];
          const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
          const marker = (pseudo: "::before" | "::after") => {
            const style = getComputedStyle(rail, pseudo);
            const margin = pseudo === "::before" ? style.marginInlineEnd : style.marginInlineStart;
            const duration = style.transitionDuration.split(",").reduce((longest, value) => {
              const time = Number.parseFloat(value) *
                (value.trim().endsWith("ms") ? 1 : 1000);
              return Math.max(longest, time);
            }, 0);
            return {
              duration,
              opacity: Number(style.opacity),
              gutter: Math.max(0,
                (Number.parseFloat(style.inlineSize) || 0) +
                (Number.parseFloat(margin) || 0)),
            };
          };
          const partialTab = () => {
            const railRect = rail.getBoundingClientRect();
            const before = marker("::before").gutter;
            const after = marker("::after").gutter;
            const left = railRect.left + (direction === "rtl" ? after : before);
            const right = railRect.right - (direction === "rtl" ? before : after);
            const index = tabs().findIndex((tab) => {
              const rect = tab.getBoundingClientRect();
              return (rect.left < left && rect.right > left) ||
                (rect.left < right && rect.right > right);
            });
            if (index === -1) throw new Error("no partially visible tab found");
            return index;
          };
          const fullyVisible = (tab: HTMLElement) => {
            const railRect = rail.getBoundingClientRect();
            const rect = tab.getBoundingClientRect();
            const before = marker("::before").gutter;
            const after = marker("::after").gutter;
            const left = railRect.left + (direction === "rtl" ? after : before);
            const right = railRect.right - (direction === "rtl" ? before : after);
            return rect.left >= left - 1 && rect.right <= right + 1;
          };
          const reduced = reducedMotion === "reduce";
          const midpointWait = reduced ? 10 : 75;
          const waitForMarker = async (opacity: number, gutter: number) => {
            const deadline = performance.now() + 500;
            let state = marker("::before");
            while ((state.opacity !== opacity || Math.abs(state.gutter - gutter) > 0.01) &&
              performance.now() < deadline) {
              await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
              state = marker("::before");
            }
            return state;
          };
          await wait(reduced ? 20 : 200);
          const initialStationary = rail.scrollLeft === 0;
          rail.scrollLeft = direction === "rtl" ? -60 : 60;
          rail.dispatchEvent(new Event("scroll"));
          await wait(midpointWait);
          const fadeIn = marker("::before");
          const shown = await waitForMarker(1, 16);
          rail.scrollLeft = 0;
          rail.dispatchEvent(new Event("scroll"));
          await wait(midpointWait);
          const fadeOut = marker("::before");
          const hidden = await waitForMarker(0, 0);

          const revealIndex = partialTab();
          tabs()[revealIndex].click();
          await wait(reduced ? 50 : 220);
          const reveal = {
            selected: tabs()[revealIndex].getAttribute("aria-selected") === "true",
            fullyVisible: fullyVisible(tabs()[revealIndex]),
          };

          (component as HTMLElement & { select(index: number): void }).select(0);
          rail.scrollLeft = 0;
          const parent = component.parentNode!;
          const next = component.nextSibling;
          component.remove();
          parent.insertBefore(component, next);
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
          const reconnectedTabs = tabs();
          reconnectedTabs[0].focus();
          reconnectedTabs[0].dispatchEvent(new KeyboardEvent("keydown", {
            key: "ArrowRight",
            bubbles: true,
            cancelable: true,
          }));
          await wait(reduced ? 50 : 220);
          const reconnectSelectsOneStep = reconnectedTabs.findIndex((tab) =>
            tab.getAttribute("aria-selected") === "true") === 1;

          (component as HTMLElement & { select(index: number): void }).select(0);
          rail.scrollLeft = 0;
          await wait(reduced ? 20 : 200);
          const cancelIndex = partialTab();
          tabs()[cancelIndex].click();
          rail.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
          rail.scrollLeft = 0;
          await wait(reduced ? 50 : 220);
          const userScrollWins = rail.scrollLeft === 0;

          // An initial `selected` past the rail's edge is revealed on
          // connect, and an edge tab scrolls fully home (the rail's
          // padding and gap lie beyond it) so no marker points at nothing.
          const initialHost = document.createElement("div");
          initialHost.innerHTML = component.outerHTML;
          const initialTabs = initialHost.firstElementChild as HTMLElement;
          initialTabs.querySelectorAll("button").forEach((tab, i, all) => {
            tab.removeAttribute("aria-selected");
            tab.toggleAttribute("selected", i === all.length - 1);
          });
          component.after(initialHost);
          await wait(reduced ? 50 : 300);
          const initialRail = initialTabs.querySelector(":scope > nav") as HTMLElement;
          const initialAfter = getComputedStyle(initialRail, "::after");
          const initialSelected = {
            atEnd: Math.abs(initialRail.scrollLeft) >=
              initialRail.scrollWidth - initialRail.clientWidth - 1,
            endMarkerHidden: Number(initialAfter.opacity) < 0.001,
          };
          initialHost.remove();

          return {
            initialStationary, fadeIn, shown, fadeOut, hidden, reveal,
            reconnectSelectsOneStep, userScrollWins, initialSelected, shortRailFits,
            scrollbarContract: enhancedScrollbar === "none" && fallbackScrollbar === "thin",
          };
        }, [direction, reducedMotion] as const);
        const fades = reducedMotion === "reduce"
          ? state.shown.duration < 1 && state.hidden.duration < 1
          : state.fadeIn.opacity > 0 && state.fadeIn.opacity < 1 &&
            state.fadeIn.gutter > 0 && state.fadeIn.gutter < 16 &&
            state.fadeOut.opacity > 0 && state.fadeOut.opacity < 1 &&
            state.fadeOut.gutter > 0 && state.fadeOut.gutter < 16;
        const passed = state.initialStationary && fades &&
          Math.abs(state.shown.opacity - 1) < 0.001 &&
          Math.abs(state.shown.gutter - 16) < 0.01 &&
          state.hidden.opacity < 0.001 && state.hidden.gutter < 0.01 &&
          state.reveal.selected && state.reveal.fullyVisible &&
          state.reconnectSelectsOneStep && state.userScrollWins && state.scrollbarContract &&
          state.initialSelected.atEnd && state.initialSelected.endMarkerHidden &&
          state.shortRailFits;
        if (!passed)
          throw new Error(`${engine} ${direction} ${reducedMotion} tabs runtime failed: ${JSON.stringify(state)}`);
      } finally {
        await ctx.close();
      }
    }
  }
}

const result: Record<string, unknown> = {};
const visuals = new Map<string, Uint8Array>();
const environment = {
  capture: "pixel-aligned-v1",
  platform: process.platform, arch: process.arch, osRelease: release(),
  playwright: playwrightVersion,
  viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2,
  browsers: {} as Record<string, string>,
};
const environmentPath = join(import.meta.dir, "snapshots", "environment.json");
let browser;
try {
  try {
    browser = await chromium.launch();
    environment.browsers.chromium = browser.version();
  } catch (e) {
    console.error("chromium launch failed — first run? bunx playwright install chromium");
    throw e;
  }
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2, // glyph fidelity in visual crops; CSS px unaffected
      colorScheme: scheme,
      reducedMotion: "reduce",
    });
    try {
      const page = await ctx.newPage();
      const resp = await page.goto(url, { waitUntil: "load" });
      if (!resp?.ok()) throw new Error(`demo.html: HTTP ${resp?.status()}`);
      const data = await page.evaluate(collectInPage, [TOKENS, PROBES] as any);
      if (data.canary !== "none")
        throw new Error("PARSE CANARY FAILED: mica.css did not parse to the end");
      delete data.canary;

      const avatarUpgrade = await page.evaluate(() => {
        const make = () => {
          const avatar = document.createElement("m-avatar");
          avatar.textContent = "TS";
          avatar.setAttribute("blobatar", "snapshot-seed");
          document.body.append(avatar);
          return avatar;
        };
        const first = make();
        const second = make();
        const properties = ["--m-avatar-body-color", "--m-avatar-eye-color"];
        const generated = properties.every((property) =>
          first.style.getPropertyValue(property) !== "");
        const deterministic = properties.every((property) =>
          first.style.getPropertyValue(property) === second.style.getPropertyValue(property));
        first.removeAttribute("blobatar");
        const restored = properties.every((property) =>
          first.style.getPropertyValue(property) === "") &&
          getComputedStyle(first).color !== "rgba(0, 0, 0, 0)";
        first.remove();
        second.remove();
        return { generated, deterministic, restored };
      });
      if (!avatarUpgrade.generated || !avatarUpgrade.deterministic || !avatarUpgrade.restored)
        throw new Error(`avatar.js upgrade failed: ${JSON.stringify(avatarUpgrade)}`);

      // ---- state probes (real interactions) ----
      const states: Record<string, unknown> = {};
      const probe = (sel: string, props: string[], pseudo?: string) =>
        page.evaluate(([s, ps, pe]: [string, string[], string?]) => {
          const el = document.querySelector(s);
          if (!el) return "MISSING";
          const cs = getComputedStyle(el, pe || undefined);
          return Object.fromEntries(ps.map((p) => [p, cs.getPropertyValue(p)]));
        }, [sel, props, pseudo] as any);

      states["avatar.blobatar.body"] = await probe(
        "m-avatar[blobatar]:not([contained])", ["background-color", "inset-block-start"],
        "::before");
      states["avatar.blobatar.eyes"] = await probe(
        "m-avatar[blobatar]:not([contained])", ["background-image"], "::after");
      states["avatar.contained.body"] = await probe(
        "m-avatar[blobatar][contained]", ["background-color", "inset-block-start"],
        "::before");

      for (const [name, sel, props] of HOVER_PROBES) {
        await page.hover(sel);
        await page.waitForTimeout(50); // let the 0.01ms reduced-motion transition finish
        states[name] = await probe(sel, props);
      }
      // Pressed danger button: --color-danger-active.
      await page.hover('button[data-variant="danger"]:not([disabled])');
      await page.mouse.down();
      await page.waitForTimeout(50);
      states["button.danger.active"] = await probe('button[data-variant="danger"]:not([disabled])', ["background-color"]);
      await page.mouse.up();
      await page.mouse.move(0, 0);

      // Combobox rows: unhide the popup by script (focusing the input would
      // open it but flip the focus modality the focus-ring probes rely on).
      const showCombobox = (show: boolean) => page.evaluate((s) => {
        const pop = document.querySelector("#combobox-status [data-combobox-popup]") as HTMLElement;
        pop.hidden = !s;
        if (s) pop.scrollIntoView({ block: "center" });
      }, show);
      await showCombobox(true);
      await page.hover("#combobox-status [role=option]:not([aria-disabled])");
      await page.waitForTimeout(50);
      states["combobox.option.hover"] = await probe(
        "#combobox-status [role=option]:not([aria-disabled])", ["background-color"]);
      await page.hover('#combobox-status [role=option][aria-disabled="true"]');
      await page.waitForTimeout(50);
      states["combobox.option.disabled.hover"] = await probe(
        '#combobox-status [role=option][aria-disabled="true"]', ["background-color", "opacity"]);
      await page.mouse.move(0, 0);
      await showCombobox(false);

      // Breadcrumb ancestor menu: open the native disclosure, hover a row.
      // Opened by script, not click: a mouse click would flip the
      // :focus-visible modality the focus-ring probes below rely on.
      const toggleCrumbs = () => page.evaluate(() => {
        const d = document.querySelector("#breadcrumbs-demo details") as HTMLDetailsElement;
        d.open = !d.open;
      });
      await toggleCrumbs();
      await page.hover("#breadcrumbs-demo [data-breadcrumb-menu] a");
      await page.waitForTimeout(50);
      states["breadcrumbs.overflow.link.hover"] = await probe(
        "#breadcrumbs-demo [data-breadcrumb-menu] a", ["background-color", "color", "text-decoration-line"]);
      states["breadcrumbs.overflow.trigger.open"] = await probe(
        "#breadcrumbs-demo summary", ["background-color", "color"]);
      await toggleCrumbs();
      await page.mouse.move(0, 0);

      // Collapsed header Menu panel (surface-overlay): current + hovered link
      // fills. Opened by script for the same focus-modality reason.
      const toggleHeaderMenu = () => page.evaluate(() =>
        (document.querySelector("#demo-header-nav") as HTMLElement).togglePopover());
      await toggleHeaderMenu();
      states["header.menu.current"] = await probe(
        "#demo-header-nav > [aria-current]", ["background-color", "color", "font-weight"]);
      await page.hover("#demo-header-nav > a:first-child");
      await page.waitForTimeout(50);
      states["header.menu.link.hover"] = await probe(
        "#demo-header-nav > a:first-child", ["background-color", "color"]);
      await page.mouse.move(0, 0);
      await toggleHeaderMenu();

      // Navigation-menu panel rows (surface-overlay), desktop and collapsed.
      // Disclosures and the Menu popover are opened by script (modality).
      // The desktop panel is fixed-positioned from the summary's viewport
      // rect, so scroll first: a later hover-scroll would strand it.
      const openNavGroup = async (sel: string, open: boolean) => {
        await page.evaluate(([s, o]) => {
          const d = document.querySelector(s as string) as HTMLDetailsElement;
          if (o) d.scrollIntoView({ block: "center" });
          d.open = o as boolean;
        }, [sel, open] as const);
        await page.waitForTimeout(100);
      };
      await openNavGroup("#navigation-menu-demo m-header:not([data-m-header-collapsed]) details", true);
      states["navigation.panel.current"] = await probe(
        "#navigation-menu-demo m-header:not([data-m-header-collapsed]) [data-nav-panel] a[aria-current]", ["background-color"]);
      await page.hover("#navigation-menu-demo m-header:not([data-m-header-collapsed]) [data-nav-panel] a:not([aria-current])");
      await page.waitForTimeout(50);
      states["navigation.panel.link.hover"] = await probe(
        "#navigation-menu-demo m-header:not([data-m-header-collapsed]) [data-nav-panel] a:not([aria-current])", ["background-color"]);
      await page.mouse.move(0, 0);
      await openNavGroup("#navigation-menu-demo m-header:not([data-m-header-collapsed]) details", false);
      const toggleNavMenu = () => page.evaluate(() =>
        (document.querySelector("#demo-navmenu-compact") as HTMLElement).togglePopover());
      await toggleNavMenu();
      await page.hover("#demo-navmenu-compact details > summary");
      await page.waitForTimeout(50);
      states["navigation.collapsed.summary.hover"] = await probe(
        "#demo-navmenu-compact details > summary", ["background-color"]);
      await page.mouse.move(0, 0);
      await openNavGroup("#demo-navmenu-compact details", true);
      states["navigation.collapsed.summary.open"] = await probe(
        "#demo-navmenu-compact details > summary", ["background-color", "min-block-size"]);
      states["navigation.collapsed.panel.current"] = await probe(
        "#demo-navmenu-compact [data-nav-panel] a[aria-current]", ["background-color"]);
      await openNavGroup("#demo-navmenu-compact details", false);
      await toggleNavMenu();

      const tabsOverflow = await page.evaluate(() => {
        const rail = document.querySelector('m-tabs[variant="underline"] > nav') as HTMLElement;
        const tabs = [...rail.querySelectorAll("button")];
        const maxScroll = rail.scrollWidth - rail.clientWidth;
        const markerGutter = (pseudo: "::before" | "::after") => {
          const style = getComputedStyle(rail, pseudo);
          const margin = pseudo === "::before" ? style.marginInlineEnd : style.marginInlineStart;
          return Math.max(0,
            (Number.parseFloat(style.inlineSize) || 0) +
            (Number.parseFloat(margin) || 0));
        };
        const edgeState = () => ({
          moreBefore: rail.scrollLeft > 1,
          moreAfter: rail.scrollLeft < maxScroll - 1,
        });
        rail.scrollLeft = 0;
        const start = edgeState();
        rail.scrollLeft = maxScroll / 2;
        const middle = edgeState();
        rail.scrollLeft = maxScroll;
        const end = edgeState();
        rail.scrollLeft = 0;
        return {
          overflows: maxScroll > 0,
          labelsStayOnOneLine: tabs.every((tab) => getComputedStyle(tab).whiteSpace === "nowrap"),
          startMarkerGutter: markerGutter("::before"),
          endMarkerGutter: markerGutter("::after"),
          edgeStates: { start, middle, end },
        };
      });
      states["tabs.underline.overflow"] = tabsOverflow;
      if (!tabsOverflow.overflows || !tabsOverflow.labelsStayOnOneLine ||
          tabsOverflow.startMarkerGutter !== 0 || tabsOverflow.endMarkerGutter !== 16 ||
          tabsOverflow.edgeStates.start.moreBefore || !tabsOverflow.edgeStates.start.moreAfter ||
          !tabsOverflow.edgeStates.middle.moreBefore || !tabsOverflow.edgeStates.middle.moreAfter ||
          !tabsOverflow.edgeStates.end.moreBefore || tabsOverflow.edgeStates.end.moreAfter)
        throw new Error(`underline tabs overflow failed: ${JSON.stringify(tabsOverflow)}`);

      const markerProperties = [
        "opacity", "inline-size", "margin-inline-start", "margin-inline-end", "margin-block-end",
        "inset-inline-start", "inset-inline-end", "background-image", "background-color", "transition-property", "transition-duration",
      ];
      // Default rail markers stick to the rail's outer edge, past its
      // padding, so scrolled labels can't show through beside them.
      states["tabs.default.marker.before"] = await probe(
        "m-tabs:not([variant]) > nav", ["inset-inline-start"], "::before");
      states["tabs.default.marker.after"] = await probe(
        "m-tabs:not([variant]) > nav", ["inset-inline-end"], "::after");
      states["tabs.underline.marker.start.before"] = await probe(
        'm-tabs[variant="underline"] > nav', markerProperties, "::before");
      states["tabs.underline.marker.start.after"] = await probe(
        'm-tabs[variant="underline"] > nav', markerProperties, "::after");
      await page.evaluate(() => {
        const rail = document.querySelector('m-tabs[variant="underline"] > nav') as HTMLElement;
        rail.scrollLeft = (rail.scrollWidth - rail.clientWidth) / 2;
      });
      await page.waitForTimeout(50);
      states["tabs.underline.marker.middle.before"] = await probe(
        'm-tabs[variant="underline"] > nav', markerProperties, "::before");
      states["tabs.underline.marker.middle.after"] = await probe(
        'm-tabs[variant="underline"] > nav', markerProperties, "::after");
      await page.evaluate(() => {
        const rail = document.querySelector('m-tabs[variant="underline"] > nav') as HTMLElement;
        rail.scrollLeft = rail.scrollWidth;
      });
      await page.waitForTimeout(50);
      states["tabs.underline.marker.end.before"] = await probe(
        'm-tabs[variant="underline"] > nav', markerProperties, "::before");
      states["tabs.underline.marker.end.after"] = await probe(
        'm-tabs[variant="underline"] > nav', markerProperties, "::after");
      await page.evaluate(() => {
        (document.querySelector('m-tabs[variant="underline"] > nav') as HTMLElement).scrollLeft = 0;
      });
      await page.waitForTimeout(50);

      const tabsReveal = await page.evaluate(async () => {
        const component = document.querySelector('m-tabs[variant="underline"]')!;
        const rail = component.querySelector(":scope > nav") as HTMLElement;
        const tabs = [...rail.querySelectorAll("button")] as HTMLElement[];
        const panels = [...component.querySelectorAll(":scope > section")] as HTMLElement[];
        rail.scrollIntoView({ block: "center", inline: "nearest" });
        rail.scrollLeft = 0;
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const railRect = rail.getBoundingClientRect();
        const endGutter = Number.parseFloat(getComputedStyle(rail, "::after").inlineSize) || 0;
        const usableEnd = railRect.right - endGutter;
        const targetIndex = tabs.findIndex((tab) => {
          const rect = tab.getBoundingClientRect();
          return rect.left < usableEnd && rect.right > usableEnd;
        });
        if (targetIndex === -1) throw new Error("no partially visible underline tab found");
        const target = tabs[targetIndex];
        const beforeRect = target.getBoundingClientRect();
        const pageScroll = window.scrollY;
        target.click();
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        const afterRect = target.getBoundingClientRect();
        const settledRailRect = rail.getBoundingClientRect();
        const beforeStyle = getComputedStyle(rail, "::before");
        const afterStyle = getComputedStyle(rail, "::after");
        const startGutter = Math.max(0,
          (Number.parseFloat(beforeStyle.inlineSize) || 0) +
          (Number.parseFloat(beforeStyle.marginInlineEnd) || 0));
        const settledEndGutter = Math.max(0,
          (Number.parseFloat(afterStyle.inlineSize) || 0) +
          (Number.parseFloat(afterStyle.marginInlineStart) || 0));
        const result = {
          target: target.textContent?.trim(),
          partiallyVisibleBefore: beforeRect.left < usableEnd && beforeRect.right > usableEnd,
          selected: target.getAttribute("aria-selected") === "true",
          matchingPanelVisible: !panels[targetIndex]?.hidden,
          scrollMoved: rail.scrollLeft > 1,
          fullyVisibleAfter: afterRect.left >= settledRailRect.left + startGutter - 1 &&
            afterRect.right <= settledRailRect.right - settledEndGutter + 1,
          pageScrollStable: Math.abs(window.scrollY - pageScroll) < 1,
        };
        (component as HTMLElement & { select(index: number): void }).select(0);
        rail.scrollLeft = 0;
        return result;
      });
      states["tabs.underline.reveal-partial"] = tabsReveal;
      if (!tabsReveal.partiallyVisibleBefore || !tabsReveal.selected ||
          !tabsReveal.matchingPanelVisible || !tabsReveal.scrollMoved ||
          !tabsReveal.fullyVisibleAfter || !tabsReveal.pageScrollStable)
        throw new Error(`underline tabs selected reveal failed: ${JSON.stringify(tabsReveal)}`);
      await page.waitForTimeout(50);

      await page.evaluate(() =>
        (document.querySelector('m-tabs[variant="underline"] > nav > button[aria-selected="true"]') as HTMLElement)?.focus());
      await page.waitForTimeout(50);
      states["tabs.underline.focus-ring"] = await probe(
        'm-tabs[variant="underline"] > nav > button[aria-selected="true"]',
        ["outline-color", "outline-width", "outline-offset", "outline-style", "box-shadow"]);

      await page.keyboard.press("End");
      await page.waitForTimeout(50);
      const tabsKeyboard = await page.evaluate(() => {
        const component = document.querySelector('m-tabs[variant="underline"]')!;
        const rail = component.querySelector(":scope > nav") as HTMLElement;
        const tabs = [...component.querySelectorAll(":scope > nav > button")];
        const panels = [...component.querySelectorAll(":scope > section")];
        const last = tabs.length - 1;
        const railRect = rail.getBoundingClientRect();
        const tabRect = tabs[last]?.getBoundingClientRect();
        const beforeStyle = getComputedStyle(rail, "::before");
        const afterStyle = getComputedStyle(rail, "::after");
        const startGutter = Math.max(0,
          (Number.parseFloat(beforeStyle.inlineSize) || 0) +
          (Number.parseFloat(beforeStyle.marginInlineEnd) || 0));
        const endGutter = Math.max(0,
          (Number.parseFloat(afterStyle.inlineSize) || 0) +
          (Number.parseFloat(afterStyle.marginInlineStart) || 0));
        return {
          endKeySelectsLast: document.activeElement === tabs[last] &&
            tabs[last]?.getAttribute("aria-selected") === "true",
          matchingPanelVisible: !(panels[last] as HTMLElement)?.hidden,
          selectedTabFullyVisible: !!tabRect &&
            tabRect.left >= railRect.left + startGutter - 1 &&
            tabRect.right <= railRect.right - endGutter + 1,
        };
      });
      states["tabs.underline.keyboard"] = tabsKeyboard;
      if (!tabsKeyboard.endKeySelectsLast || !tabsKeyboard.matchingPanelVisible ||
          !tabsKeyboard.selectedTabFullyVisible)
        throw new Error(`underline tabs keyboard behavior failed: ${JSON.stringify(tabsKeyboard)}`);
      await page.keyboard.press("Home");

      await page.evaluate(() =>
        (document.querySelector('input[type="text"]') as HTMLElement)?.focus());
      await page.waitForTimeout(50);
      states["input.focus-ring"] = await probe('input[type="text"]',
        ["outline-color", "outline-width", "outline-offset", "outline-style"]);
      await page.evaluate(() =>
        (document.querySelector("m-segmented input:checked") as HTMLElement)?.focus());
      await page.waitForTimeout(50);
      states["segmented.focus-ring"] = await probe(
        "m-segmented label:has(input:focus-visible)",
        ["outline-color", "outline-width", "outline-offset", "outline-style"]);
      await page.evaluate(() =>
        (document.querySelector('m-stepper > [data-step="previous"]') as HTMLElement)?.focus());
      await page.waitForTimeout(50);
      states["stepper.focus-ring"] = await probe(
        'm-stepper > [data-step="previous"]:focus-visible',
        ["outline-color", "outline-width", "outline-offset", "outline-style", "z-index"]);
      await page.evaluate(() =>
        (document.querySelector('[data-visually-hidden="focusable"]') as HTMLElement)?.focus());
      await page.waitForTimeout(50);
      // Focused: the hiding rule stops matching, so the element returns to
      // its own styling rather than being un-hidden by an undo rule.
      states["visually-hidden.focused"] = await probe('[data-visually-hidden="focusable"]',
        ["position", "inline-size", "clip-path", "white-space"]);
      await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());

      await page.evaluate(() => document.querySelector("dialog")?.showModal());
      await page.waitForTimeout(50);
      states["dialog.open"] = await probe("dialog[open]",
        ["background-color", "border-top-color", "box-shadow"]);
      states["dialog.backdrop"] = await probe("dialog[open]",
        ["background-color"], "::backdrop");
      // corner X sizes to its glyph, not the button preset's control height
      states["dialog.close"] = await probe("dialog[open] > button.close",
        ["block-size", "inline-size", "top", "right"]);
      await page.evaluate(() => document.querySelector("dialog[open]")?.close());
      await page.waitForTimeout(50);

      // Mobile drawer: drawer.js replaces the CSS-only giant shadow with
      // an ordinary fixed overlay whose opacity follows drag progress.
      await page.setViewportSize({ width: 390, height: 800 });
      await page.evaluate(() =>
        (document.getElementById("demo-drawer") as HTMLDialogElement)?.showModal());
      await page.waitForTimeout(50);
      states["drawer.open"] = await probe("#demo-drawer[open]", ["box-shadow"]);
      states["drawer.overlay.open"] = await probe("[data-mica-drawer-overlay]",
        ["display", "background-color", "opacity"]);

      const drag = await page.evaluate(() => {
        const dialog = document.getElementById("demo-drawer")!;
        const header = dialog.querySelector("header")!;
        const dr = dialog.getBoundingClientRect();
        const hr = header.getBoundingClientRect();
        return {
          x: hr.left + hr.width / 2,
          y: hr.top + Math.min(12, hr.height / 2),
          dy: dr.height / 4,
        };
      });
      await page.mouse.move(drag.x, drag.y);
      await page.mouse.down();
      await page.mouse.move(drag.x, drag.y + drag.dy);
      await page.waitForTimeout(50);
      states["drawer.overlay.drag"] = await probe("[data-mica-drawer-overlay]",
        ["opacity"]);
      // End with negligible upward velocity so the sub-threshold drag
      // reliably cancels instead of satisfying the flick threshold.
      await page.waitForTimeout(50);
      await page.mouse.move(drag.x, drag.y + drag.dy - 1);
      await page.mouse.up();
      await page.waitForTimeout(50);
      states["drawer.overlay.cancelled"] = await probe("[data-mica-drawer-overlay]",
        ["opacity"]);

      // Shipped iOS drops the closed top-layer dialog before transitionend,
      // which used to strand the drag-dismiss inline translate off-screen.
      // Suppress that event, dismiss, and reopen before the timeout fallback
      // to assert that the open mutation clears the stale transform itself.
      const noDrawerTransition = await page.addStyleTag({
        content: "dialog[data-drawer] { transition: none !important; }",
      });
      await page.mouse.move(drag.x, drag.y);
      await page.mouse.down();
      await page.mouse.move(drag.x, drag.y + drag.dy * 2);
      await page.waitForTimeout(50);
      await page.mouse.move(drag.x, drag.y + drag.dy * 2 + 1);
      await page.mouse.up();
      await page.waitForTimeout(30);
      await page.evaluate(() =>
        (document.getElementById("demo-drawer") as HTMLDialogElement)?.showModal());
      await page.waitForTimeout(50);
      states["drawer.reopened-after-dismiss"] = await probe("#demo-drawer[open]",
        ["translate"]);
      const reopenedVisible = await page.evaluate(() =>
        document.getElementById("demo-drawer")!.getBoundingClientRect().top < innerHeight);
      if (!reopenedVisible)
        throw new Error("drawer stayed translated off-screen after drag-dismiss reopen");
      await noDrawerTransition.evaluate((style) => style.remove());
      await page.evaluate(() =>
        (document.getElementById("demo-drawer") as HTMLDialogElement)?.close());
      await page.waitForTimeout(50);
      states["drawer.overlay.closed"] = await probe("[data-mica-drawer-overlay]",
        ["opacity"]);
      await page.setViewportSize({ width: 1280, height: 800 });

      await page.evaluate(() =>
        (document.querySelector("[popover]") as any)?.showPopover());
      await page.waitForTimeout(50);
      states["popover.open"] = await probe("[popover]:popover-open",
        ["background-color", "border-top-color"]);
      await page.evaluate(() =>
        (document.querySelector("[popover]:popover-open") as any)?.hidePopover());

      // anchored popover opened by its invoker: block-axis gap only, so the
      // panel's start edge lines up with the trigger (dx 0, dy = --space-2xs)
      await page.locator('[popovertarget="demo-menu"]').first().click();
      await page.waitForTimeout(150);
      states["popover.anchored"] = await page.evaluate(() => {
        const a = document.querySelector('[popovertarget="demo-menu"]')!.getBoundingClientRect();
        const m = document.getElementById("demo-menu")!;
        const r = m.getBoundingClientRect();
        const cs = getComputedStyle(m);
        return { dx: Math.round(r.left - a.left), dy: Math.round(r.top - a.bottom),
          "margin-top": cs.marginTop, "margin-left": cs.marginLeft };
      });
      await page.evaluate(() => (document.getElementById("demo-menu") as any)?.hidePopover());

      // toast position token — default corner + one style-query branch.
      // Probes used inset/margin values on an OPEN toast (closed popovers
      // are display:none and report unresolved calc strings).
      const toastPos = ["top", "right", "bottom", "left", "margin-left", "margin-right"];
      await page.evaluate(() =>
        (document.getElementById("demo-toast") as any)?.showPopover());
      await page.waitForTimeout(50);
      states["toast.position.default"] = await probe("m-toast:popover-open", toastPos);
      states["toast.close"] = await probe("m-toast:popover-open > button.close",
        ["block-size", "inline-size", "top", "right"]);
      await page.evaluate(() =>
        document.documentElement.style.setProperty("--toast-position", "top-center"));
      await page.waitForTimeout(50);
      states["toast.position.top-center"] = await probe("m-toast:popover-open", toastPos);
      await page.evaluate(() =>
        document.documentElement.style.removeProperty("--toast-position"));
      // phone width: the toast keeps the corner inset as its far-side gutter
      await page.setViewportSize({ width: 375, height: 800 });
      await page.waitForTimeout(50);
      states["toast.narrow"] = await probe("m-toast:popover-open",
        ["inline-size", "left", "right"]);
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.evaluate(() =>
        (document.querySelector("m-toast:popover-open") as any)?.hidePopover());
      // variant glyph: sized and centered on the title's first line
      await page.evaluate(() =>
        (document.getElementById("demo-toast-ok") as any)?.showPopover());
      await page.waitForTimeout(50);
      states["toast.success.glyph"] = await probe("#demo-toast-ok",
        ["position", "top", "left", "inline-size", "block-size", "background-color"], "::before");
      await page.evaluate(() =>
        (document.getElementById("demo-toast-ok") as any)?.hidePopover());

      (data as any).states = states;

      // ---- visual probes (element crops, PNG baselines) ----
      for (const [name, sel] of VISUAL_PROBES) {
        const shot = await captureVisual(page.locator(sel).first());
        visuals.set(`${name}.${scheme}`, shot);
      }

      await captureRoundedControls(page, scheme);
      await captureToastGlyph(page, `toast.success.${scheme}`);

      // ---- axe pass (hard assert, not a snapshot) ----
      await page.addScriptTag({ path: join(ROOT, "node_modules/axe-core/axe.min.js") });
      const axe = await page.evaluate(async () => {
        const res = await (window as any).axe.run(document, {
          // no disabled rules yet; add here WITH justification if needed
        });
        return res.violations.map((v: any) => ({
          id: v.id, impact: v.impact,
          nodes: v.nodes.slice(0, 5).map((n: any) => n.target.join(" ")),
        }));
      });
      if (axe.length) {
        console.error(`AXE VIOLATIONS (${scheme}):`);
        console.error(JSON.stringify(axe, null, 1));
        throw new Error(`axe found ${axe.length} violation(s) in ${scheme} mode`);
      }

      result[scheme] = data;
    } finally {
      await ctx.close();
    }
  }

  await assertTabsOverflowRuntime(browser, "chromium");

  // ---- webkit pass: parse canary + visual crops only ----
  await browser.close();
  try {
    browser = await webkit.launch();
    environment.browsers.webkit = browser.version();
  } catch (e) {
    console.error("webkit launch failed — first run? bunx playwright install webkit");
    throw e;
  }
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2,
      colorScheme: scheme,
      reducedMotion: "reduce",
    });
    try {
      const page = await ctx.newPage();
      const resp = await page.goto(url, { waitUntil: "load" });
      if (!resp?.ok()) throw new Error(`demo.html: HTTP ${resp?.status()} (webkit)`);
      const canary = await page.evaluate(() => {
        const c = document.createElement("m-error");
        document.body.append(c);
        const d = getComputedStyle(c).display;
        c.remove();
        return d;
      });
      if (canary !== "none")
        throw new Error("PARSE CANARY FAILED in webkit: mica.css did not parse to the end");
      for (const [name, sel] of VISUAL_PROBES) {
        const shot = await captureVisual(page.locator(sel).first());
        visuals.set(`${name}.${scheme}.webkit`, shot);
      }
      await captureRoundedControls(page, scheme, ".webkit");
      await captureToastGlyph(page, `toast.success.${scheme}.webkit`);
    } finally {
      await ctx.close();
    }
  }
  await assertTabsOverflowRuntime(browser, "webkit");
} finally {
  await browser?.close();
  server.stop();
}

// ---------------------------------------------------------------- output
function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.keys(v as object).sort().map((k) => [k, sortKeys((v as any)[k])]));
  return v;
}
const text = JSON.stringify(sortKeys(result), null, 1) + "\n";
const count = Object.values(result as any)
  .reduce((n: number, v: any) => n + Object.keys(v.tokens).length + Object.keys(v.elements).length, 0);

// visual compare: exact-size match required; pixelmatch reports diffs.
// Compare in the recorded capture environment; OS/browser differences can paint differently.
async function compareVisuals(): Promise<string[]> {
  const failures: string[] = [];
  for (const [key, buf] of visuals) {
    const basePath = join(VISUAL_DIR, `${key}.png`);
    const baseFile = Bun.file(basePath);
    if (!(await baseFile.exists())) { failures.push(`${key}: no baseline`); continue; }
    const a = PNG.sync.read(Buffer.from(await baseFile.arrayBuffer()));
    const b = PNG.sync.read(Buffer.from(buf));
    if (a.width !== b.width || a.height !== b.height) {
      failures.push(`${key}: size ${a.width}x${a.height} -> ${b.width}x${b.height}`);
      await Bun.write(join(VISUAL_DIR, `${key}.current.png`), buf);
      continue;
    }
    const diffPng = new PNG({ width: a.width, height: a.height });
    const n = pixelmatch(a.data, b.data, diffPng.data, a.width, a.height,
      { threshold: 0.1 });
    if (n > 0) {
      failures.push(`${key}: ${n} pixel(s) differ`);
      await Bun.write(join(VISUAL_DIR, `${key}.current.png`), buf);
      await Bun.write(join(VISUAL_DIR, `${key}.diff.png`),
        PNG.sync.write(diffPng));
    }
  }
  return failures;
}

const check = process.argv.includes("--check");
if (check) {
  const recordedEnvironment = Bun.file(environmentPath);
  if (!(await recordedEnvironment.exists())) {
    console.warn("Baseline capture environment is unknown (no environment.json).");
  } else if (JSON.stringify(sortKeys(await recordedEnvironment.json())) !== JSON.stringify(sortKeys(environment))) {
    console.warn("Capture environment differs from tools/snapshots/environment.json; rendering may differ. This does not waive snapshot failures.");
    console.warn(JSON.stringify(environment));
  }
  const baseline = Bun.file(BASELINE);
  if (!(await baseline.exists())) {
    console.error("no baseline; run without --check first");
    process.exit(2);
  }
  const jsonOk = (await baseline.text()) === text;
  const visualFailures = await compareVisuals();
  if (jsonOk && visualFailures.length === 0) {
    console.log(`ok: ${count} probes + ${visuals.size} visuals match baseline (both schemes)`);
    process.exit(0);
  }
  if (!jsonOk) {
    const tmp = join(import.meta.dir, "snapshots", ".current.json");
    await Bun.write(tmp, text);
    Bun.spawnSync(
      ["git", "diff", "--no-index", "--color", BASELINE, tmp], { stdout: "inherit" });
    await Bun.file(tmp).delete();
  }
  for (const f of visualFailures)
    console.error(`VISUAL DRIFT ${f} (see tools/snapshots/visual/*.current.png|*.diff.png)`);
  console.error("\nSNAPSHOT DRIFT — intentional? re-bless: bun tools/snapshot.ts");
  process.exit(1);
} else {
  await Bun.write(BASELINE, text);
  await Bun.write(environmentPath, JSON.stringify(environment, null, 2) + "\n");
  for (const [key, buf] of visuals)
    await Bun.write(join(VISUAL_DIR, `${key}.png`), buf);
  // stale artifacts from previous failed checks
  for (const f of new Bun.Glob("*.{current,diff}.png").scanSync(VISUAL_DIR))
    await Bun.file(join(VISUAL_DIR, f)).delete();
  console.log(`blessed: ${count} probes + ${visuals.size} visuals -> tools/snapshots/`);
}
