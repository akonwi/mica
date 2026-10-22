// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T & HTMLElement>(s)!;
    const rows = [...document.querySelectorAll("#rows tr")].slice(0, 3).map((tr) => tr.querySelector("a")?.textContent ?? tr.textContent!.replace(/\s+/g, " ").trim());
    const sorted = document.querySelector("th[aria-sort]");
    const all = $<HTMLInputElement>("#select-page");
    const active = document.activeElement as HTMLElement | null;
    const focus = !active || active === document.body ? "body" : active.id || active.getAttribute("aria-label") || active.textContent?.trim().slice(0, 40) || active.tagName;
    const hiddenColumns = [...document.querySelectorAll("th[data-column][hidden]")].map((th) => th.getAttribute("data-column"));
    return [
      $("#range").textContent!.trim(),
      $("[data-page-status]").textContent,
      `rows ${document.querySelectorAll("#rows tr").length}: ${rows.join(" / ")}`,
      `sort ${sorted ? `${sorted.textContent!.replace(/\s+/g, " ").trim()} ${sorted.getAttribute("aria-sort")}` : "none"}`,
      `bulk ${$("#bulk").hidden ? "hidden" : $("#selected-count").textContent}`,
      `all ${all.checked ? "checked" : all.indeterminate ? "mixed" : "clear"}${all.disabled ? " disabled" : ""}`,
      `filters ${$("[data-table-filters]").inert ? "inert" : "live"}, reset ${$("#reset").hidden ? "hidden" : "shown"}`,
      `hidden [${hiddenColumns.join(",")}]`,
      `focus ${focus}`,
      `notice "${$("#notice").textContent}"`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("search", () => page.fill("#search", "design"));
  await step("clear filters", () => page.click("#reset"));
  await step("sort by owner", () => page.click("[data-sort=owner]"));
  await step("owner again", () => page.click("[data-sort=owner]"));
  await step("select two", async () => { await page.locator("#rows input").nth(0).check(); await page.locator("#rows input").nth(2).check(); });
  await step("select page", () => page.click("#select-page"));
  await step("clear selection", () => page.click("#clear-selection"));
  await step("next page", () => page.getByRole("button", { name: "Next page" }).click());
  await step("page 6", () => page.getByRole("button", { name: "Page 6" }).click());
  await step("page 5", () => page.getByRole("button", { name: "Page 5" }).click());
  // Next disables on the last page: focus moves to the result status.
  await step("next to the last page", () => page.getByRole("button", { name: "Next page" }).click());
  await step("rows per page 20", () => page.selectOption("#page-size", "20"));
  await step("hide sorted owner column", async () => { await page.click("#columns-trigger"); await page.locator("#columns label", { hasText: "Owner" }).click(); await page.keyboard.press("Escape"); });
  await step("status Paused", () => page.selectOption("#status-filter", "Paused"));
  await step("archive first via row menu", async () => { await page.locator("#rows td.actions button").first().click(); await page.click("#archive-row"); });
  await step("archived filter", () => page.selectOption("#status-filter", "Archived"));
  await step("open project", () => page.locator("#rows a").first().click());
  seen.push(`dialog: ${await page.evaluate(() => { const d = document.querySelector("dialog")!; return `${d.open} ${d.querySelector("h2")!.textContent} ${d.querySelector("dd")?.textContent}`; })}`);
  await page.keyboard.press("Escape");
  for (const scenario of ["loading", "error", "empty"]) await step(`scenario ${scenario}`, () => page.selectOption("#scenario", scenario));
  await step("create from empty", async () => { await page.locator("#rows button").click(); await page.keyboard.press("Escape"); });
  return seen;
}
