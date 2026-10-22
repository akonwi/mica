// The page's controls drive the preview frame by postMessage; the frame's
// app (HTML or React) must answer the same protocol. Observations must agree.
import type { Page } from "playwright";

const observe = async (page: Page) => {
  const frame = page.frameLocator("#bottom-preview");
  const width = await page.locator("#bottom-preview").evaluate((f) => getComputedStyle(f).maxInlineSize);
  const inside = await frame.locator("body").evaluate(() => {
    const settings = document.querySelector('[data-destination="settings"]:not(header *)')!;
    return [
      `icons ${document.querySelectorAll(".icon-wrap").length}`,
      `text badge ${(document.querySelector(".text-badge") as HTMLElement).hidden ? "hidden" : "shown"}`,
      `settings href=${settings.getAttribute("href")} aria-disabled=${settings.getAttribute("aria-disabled")}`,
      `scheme "${document.documentElement.style.colorScheme}"`,
    ].join(" | ");
  });
  return `frame ${width} | ${inside}`;
};

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const settle = () => page.waitForTimeout(150); // postMessage is async
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); await settle(); seen.push(`${label}: ${await observe(page)}`); };
  await page.frameLocator("#bottom-preview").locator("[data-bottom-nav]").waitFor();
  await settle();
  seen.push(`initial: ${await observe(page)}`);
  await step("text only", () => page.click("#bottom-text"));
  await step("disable settings", () => page.click("#bottom-disabled"));
  await step("320px", () => page.click("#bottom-small"));
  await step("icons back", () => page.click("#bottom-text"));
  await step("enable settings", () => page.click("#bottom-disabled"));
  await step("dark OS", () => page.emulateMedia({ colorScheme: "dark" }));
  await step("light OS", () => page.emulateMedia({ colorScheme: "light" }));
  return seen;
}
