// Shared by behavior.ts files (run by tools/react-docs-check.ts in both
// editions): where every open floating surface sits. The pixel check sees
// only closed specimens, so an overlay misplaced only while open (a modal
// pinned to the top, a menu off its anchor) shows up here or nowhere.
//
// Surfaces: top-layer popovers and dialogs, and the panels mica positions
// itself (navigation panels, the breadcrumb ancestor menu, the combobox
// popup). Measured once animations have finished and the layout has held
// still for two frames, rounded to the pixel. Call it before reading other
// state in a step: those frames also let the browser settle focus (a
// closed dialog's button keeps focus until the next rendering update).
import type { Page } from "playwright";

const SELECTOR = [
  ":popover-open",
  "dialog[open]",
  "details[open] > [data-nav-panel]",
  "details[open] > [data-breadcrumb-menu]",
  "[data-combobox-popup]:not([hidden])",
].join(", ");

export async function surfaces(page: Page): Promise<string> {
  // Entrance transitions (opacity, scale) move a surface's box: wait them out.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"), null, { timeout: 3000 })
    .catch(() => {});
  const found = await page.evaluate(async (selector) => {
    const name = (e: Element) => {
      const tag = e.tagName.toLowerCase();
      if (e.id) return `${tag}#${e.id}`;
      return `${tag}[${e.getAttribute("aria-label") ?? (e.hasAttribute("data-combobox-popup") ? "combobox" : "")}]`;
    };
    const measure = () => [...document.querySelectorAll(selector)].map((e) => {
      const r = e.getBoundingClientRect();
      return `${name(e)} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`;
    }).join("; ");
    // Modules place panels in a frame after a resize or toggle: report the
    // layout once it has held still for two frames (or after a second).
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    let last = measure(), still = 0;
    for (let i = 0; i < 60 && still < 2; i++) {
      await frame();
      const now = measure();
      still = now === last ? still + 1 : 0;
      last = now;
    }
    return last;
  }, SELECTOR);
  return `surfaces [${found}]`;
}
