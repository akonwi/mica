// The page's controls drive the preview frame by postMessage; the frame's
// app (HTML or React) must answer the same protocol. Observations must agree.
import type { Page } from "playwright";

const observe = async (page: Page) => {
  const width = await page.locator("#sidebar-example").evaluate((f) => f.style.inlineSize);
  const inside = await page.frameLocator("#sidebar-example").locator("body").evaluate(() => {
    const layout = document.querySelector("m-sidebar-layout")!;
    return `variant ${layout.getAttribute("variant")} | mobile ${layout.hasAttribute("data-m-sidebar-mobile")} | scheme "${document.documentElement.style.colorScheme}"`;
  });
  return `frame "${width}" | ${inside}`;
};

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const settle = () => page.waitForTimeout(150); // postMessage and resize are async
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); await settle(); seen.push(`${label}: ${await observe(page)}`); };
  await page.frameLocator("#sidebar-example").locator("m-sidebar-layout[data-m-sidebar-ready]").waitFor();
  await settle();
  seen.push(`initial: ${await observe(page)}`);
  for (const value of ["inset", "docked"]) await step(`variant ${value}`, () => page.click(`label:has([name=sidebar-variant][value=${value}])`));
  await step("mobile size", () => page.click("label:has([name=sidebar-size][value=mobile])"));
  await step("variant inset (mobile)", () => page.click("label:has([name=sidebar-variant][value=inset])"));
  await step("dark OS, then a change", async () => { await page.emulateMedia({ colorScheme: "dark" }); await page.click("label:has([name=sidebar-variant][value=docked])"); });
  await step("light OS, then a change", async () => { await page.emulateMedia({ colorScheme: "light" }); await page.click("label:has([name=sidebar-size][value=desktop])"); });
  return seen;
}
