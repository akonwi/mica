// Run by tools/react-docs-check.ts against both editions; the React
// edition must observe exactly what the HTML edition does. This is what
// proves the React examples' onInputCapture wiring: a rule run in onInput
// leaves m-field one keystroke stale.
import type { Page } from "playwright";

const field = (page: Page, id: string) =>
  page.evaluate((id) => {
    const host = document.getElementById(id)!.closest("m-field")!;
    const active = host.querySelector("m-error[active]");
    return `${host.getAttribute("invalid") ?? "valid"} ${active?.textContent?.trim() ?? "-"}`;
  }, id);

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.fill("#handle", "admin");
  await page.click("#custom-form button");
  seen.push(`reserved handle submitted: ${await field(page, "handle")}`);
  await page.locator("#handle").press("2");
  seen.push(`then edited: ${await field(page, "handle")}`);

  await page.fill("#start", "2026-05-10");
  await page.fill("#end", "2026-05-01");
  await page.click("#dates-form button");
  seen.push(`end before start: ${await field(page, "end")}`);
  await page.fill("#start", "2026-04-01");
  seen.push(`start moved earlier: ${await field(page, "end")}`);

  await page.fill("#email", "taken@example.com");
  await page.click("#save");
  await page.waitForFunction(() => document.querySelector("#server-status")!.textContent!.includes("correct"));
  seen.push(`taken email: ${await field(page, "email")}, focus #${await page.evaluate(() => document.activeElement?.id)}`);
  await page.locator("#email").press("x");
  seen.push(`then edited: ${await field(page, "email")}`);
  return seen;
}
