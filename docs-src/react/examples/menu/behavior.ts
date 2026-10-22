// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement;
    const open = [...document.querySelectorAll("m-menu")].filter((m) => m.matches(":popover-open")).map((m) => m.id);
    return [
      `menus [${open}]`,
      `rename ${(document.querySelector("#rename-dialog") as HTMLDialogElement).open ? "open" : "closed"}`,
      `file "${document.querySelector("#file-name")!.textContent}"`,
      `status "${document.querySelector("#activity")!.textContent}"`,
      `icons ${document.querySelector("#file-menu")!.classList.contains("no-icons") ? "off" : "on"}`,
      `focus ${active === document.body ? "body" : active.id || `${active.tagName} ${active.textContent?.trim().slice(0, 20)}`}`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); await page.waitForTimeout(80); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  const item = (text: string) => page.locator("m-menu button", { hasText: text });
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("open More", () => page.click("#more"));
  await step("arrow down", () => page.keyboard.press("ArrowDown"));
  await step("duplicate", () => item("Duplicate").click());
  await step("context menu", () => page.click("article.file", { button: "right" }));
  await step("escape", () => page.keyboard.press("Escape"));
  await step("shift+F10", async () => { await page.focus("article.file"); await page.keyboard.press("Shift+F10"); });
  await step("submenu by Right Arrow", async () => { await item("Reassign").focus(); await page.keyboard.press("ArrowRight"); });
  await step("assign", () => item("Sam Rivera").click());
  await step("disabled item", async () => { await page.click("#more"); await item("Download original").click({ force: true }); });
  await step("rename", async () => { if (!(await page.locator("#file-menu").evaluate((m) => m.matches(":popover-open")))) await page.click("#more"); await item("Rename").click(); });
  await step("save new name", async () => { await page.fill("#rename-input", "Brand book.pdf"); await page.click("#rename-dialog button[value='save']"); });
  await step("rename, cancel", async () => { await page.click("#more"); await item("Rename").click(); await page.click("#rename-dialog button[value='cancel']"); });
  // From the context menu, the app (not the dialog) returns focus to More.
  await step("rename from context menu, cancel", async () => { await page.click("article.file", { button: "right" }); await item("Rename").click(); await page.click("#rename-dialog button[value='cancel']"); });
  await step("hide icons", () => page.click("#icons"));
  await step("trash", async () => { await page.click("#more"); await item("Move to trash").click(); });
  return seen;
}
