// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement;
    const shown = (id: string) => {
      const root = document.getElementById(id)!;
      const items = [...root.querySelectorAll("[data-command-item]")].filter((e) => !(e as HTMLElement).hidden && (e as HTMLElement).offsetParent !== null);
      const current = root.querySelector("[data-command-item][aria-selected='true'], [data-command-item][data-active]") as HTMLElement | null;
      return `${id} q="${(root.querySelector("input") as HTMLInputElement).value}" items ${items.length} active "${current?.textContent?.trim().slice(0, 18) ?? "-"}" empty ${(root.querySelector("[data-command-empty]") as HTMLElement).hidden ? "hidden" : "shown"}`;
    };
    return [
      `palette ${(document.querySelector("#palette") as HTMLDialogElement).open ? "open" : "closed"}`,
      `create ${(document.querySelector("#create") as HTMLDialogElement).open ? "open" : "closed"}`,
      shown("inline-command"),
      shown("dialog-command"),
      `compact ${document.querySelectorAll("m-command-palette[data-compact]").length} dividers ${document.querySelectorAll("m-command-list[dividers]").length}`,
      `activity "${document.querySelector("#activity")!.textContent}"`,
      `focus ${active === document.body ? "body" : active.id || `${active.tagName} ${active.getAttribute("aria-label") ?? ""}`}`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); await page.waitForTimeout(60); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  const inline = page.locator("#inline-command input");
  await step("inline filter", () => inline.fill("pro"));
  await step("arrow down", () => inline.press("ArrowDown"));
  await step("no match", () => inline.fill("zzz"));
  await step("reset", () => page.click("#reset"));
  await step("inline: pause via Enter", async () => { await inline.fill("pause"); await inline.press("Enter"); });
  await step("open palette", () => page.click("#open"));
  await step("type in palette", () => page.keyboard.type("copy"));
  await step("escape closes at once", () => page.keyboard.press("Escape"));
  await step("reopen clears the query", () => page.click("#open"));
  await step("cmd+k closes", () => page.keyboard.press("ControlOrMeta+k"));
  await step("cmd+k opens", () => page.keyboard.press("ControlOrMeta+k"));
  await step("create from palette", () => page.click("#dialog-command [data-value='create']"));
  await step("cmd+k ignored over create", () => page.keyboard.press("ControlOrMeta+k"));
  await step("name and create", async () => { await page.fill("#project-name", "Atlas"); await page.click("#create button[value='create']"); });
  await step("create, cancel", async () => { await page.click("#reset"); await page.click("#inline-command [data-value='create']"); await page.click("#create button[value='cancel']"); });
  await step("copy link", () => page.click("#inline-command [data-value='copy']"));
  // closedby="any" light dismiss (not every engine has it yet): observed,
  // then closed either way so the next steps start from the page.
  await step("light dismiss", async () => { await page.click("#open"); await page.mouse.click(5, 5); });
  await step("closed", async () => { if (await page.locator("#palette").evaluate((d) => (d as HTMLDialogElement).open)) await page.keyboard.press("Escape"); });
  await step("compact", () => page.click("#compact"));
  await step("no dividers", () => page.click("#dividers"));
  return seen;
}
