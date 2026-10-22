// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const open = [...document.querySelectorAll("nav[data-navigation-menu] details")].filter((d) => (d as HTMLDetailsElement).open).map((d) => d.querySelector("summary")!.textContent);
    const active = document.activeElement as HTMLElement;
    const nav = document.querySelector("#site-nav") as HTMLElement;
    return [
      `open [${open}]`,
      `current ${document.querySelector("#site-nav [aria-current]")?.textContent}`,
      `destination "${document.querySelector("#destination")!.textContent}"`,
      `focus ${active === document.body ? "body" : `${active.tagName} ${active.id || active.textContent?.trim().slice(0, 20)}`}`,
      `align ${document.querySelector("m-header")!.getAttribute("align")}`,
      `narrow ${document.querySelector(".stage")!.hasAttribute("data-narrow")}`,
      `menu ${nav.matches(":popover-open") ? "open" : "closed"}`,
      `hash ${location.hash}`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("open product", () => page.click("summary:text-is('Product')"));
  await step("open resources (exclusive)", () => page.click("summary:text-is('Resources')"));
  await step("escape (module)", () => page.keyboard.press("Escape"));
  await step("reopen, outside click", async () => { await page.click("summary:text-is('Product')"); await page.mouse.click(5, 5); });
  await step("follow a panel link", async () => { await page.click("summary:text-is('Product')"); await page.click("[data-nav-panel] a:has-text('Reports')"); });
  await step("direct link", () => page.click("#site-nav > a:text-is('Pricing')"));
  await step("align end", () => page.click("#align"));
  await step("align start", () => page.click("#align"));
  await step("mobile", () => page.click("label:has-text('Mobile')"));
  await step("menu button", () => page.click("button[data-menu]"));
  await step("group inside menu", () => page.click("summary:text-is('Resources')"));
  await step("menu link", () => page.click("[data-nav-panel] a:has-text('Guides')"));
  await step("desktop", async () => { if (await page.locator("#site-nav").evaluate((n) => n.matches(":popover-open"))) await page.keyboard.press("Escape"); await page.click("label:has-text('Desktop')"); });
  return seen;
}
