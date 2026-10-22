// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const status = document.querySelector<HTMLElement>("m-combobox [role=status]")!;
    const options = [...document.querySelectorAll("m-combobox [role=option]")].map((o) => o.textContent!.replace(/\s+/g, " ").trim());
    const input = document.querySelector<HTMLInputElement>("#city")!;
    return `input "${input.value}" | status ${status.hidden ? "hidden" : `"${status.textContent!.trim()}"`} | options [${options.join(", ")}] | ${document.querySelector("#receipt")!.textContent}`;
  });

const settled = (page: Page) =>
  page.waitForFunction(() => !document.querySelector("m-combobox [role=status]")?.textContent?.includes("Searching"), null, { timeout: 3000 });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.locator("#city").focus();
  await page.keyboard.type("P");
  seen.push(`one letter: ${await surfaces(page)} | ${await observe(page)}`);
  await page.keyboard.type("aris");
  seen.push(`typed: ${await surfaces(page)} | ${await observe(page)}`);
  await settled(page);
  seen.push(`results: ${await surfaces(page)} | ${await observe(page)}`);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(700); // a stray search would land by now
  seen.push(`chose the second: ${await surfaces(page)} | ${await observe(page)}`);
  for (const chip of ["Try NYC", "No matches", "Search error"]) {
    await page.keyboard.press("Escape"); // the open popup covers the chips
    await page.getByRole("button", { name: chip }).click();
    await settled(page);
    seen.push(`${chip}: ${await surfaces(page)} | ${await observe(page)}`);
  }
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Clear" }).click();
  seen.push(`cleared: ${await surfaces(page)} | ${await observe(page)}`);
  return seen;
}
