// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const details = document.querySelector("m-breadcrumb-overflow details") as HTMLDetailsElement;
    const active = document.activeElement as HTMLElement;
    return `menu ${details.open ? "open" : "closed"} | feedback "${document.querySelector("#feedback")!.textContent}" | dir ${document.documentElement.dir || "-"} | narrow ${document.body.hasAttribute("data-narrow")} | focus ${active === document.body ? "body" : active.textContent?.trim()}`;
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("open ancestors", () => page.locator("summary[aria-label='Show ancestor pages']").click());
  await step("escape (module)", () => page.keyboard.press("Escape"));
  await step("reopen, outside click", async () => { await page.locator("summary[aria-label='Show ancestor pages']").click(); await page.mouse.click(5, 5); });
  await step("ancestor link", async () => { await page.locator("summary[aria-label='Show ancestor pages']").click(); await page.locator("[data-breadcrumb-menu] a", { hasText: "Design team" }).click(); });
  await step("rtl", () => page.click("#rtl"));
  await step("narrow", () => page.click("#narrow"));
  return seen;
}
