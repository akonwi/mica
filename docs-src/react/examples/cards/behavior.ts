// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const notes = [...document.querySelectorAll("#notes > li")].map((li) => `${li.querySelector("p")!.textContent!.slice(0, 22)}${li.querySelector("p a") ? " (mention)" : ""} ${li.querySelector("[data-list-meta] span")!.textContent}`);
    const dialogs = [...document.querySelectorAll("dialog")].filter((d) => d.open).map((d) => d.querySelector("h2")!.textContent);
    const body = [...document.body.attributes].map((a) => a.name).filter((n) => !["data-example", "data-hydrated"].includes(n));
    return `${notes.join(" / ")} | dialogs [${dialogs.join(",")}] | status "${document.querySelector("#status")!.textContent}" | body [${body.join(",")}]`;
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("add note", () => page.click("#add-note"));
  await step("save new", async () => { await page.fill("#note-body", "Set pieces looked sharp"); await page.locator("#edit-form button[data-variant=primary]").click(); });
  await step("edit mention note", async () => { await page.locator("#notes li").nth(1).getByRole("button", { name: "Edit" }).click(); seen.push(`editor has: ${await page.inputValue("#note-body")}`); });
  await step("save edit", async () => { await page.fill("#note-body", "Reed was the outlet all game."); await page.locator("#edit-form button[data-variant=primary]").click(); });
  await step("detail link", () => page.getByRole("link", { name: "Jamie Reed", exact: true }).click());
  await step("close", () => page.keyboard.press("Escape"));
  await step("note form", async () => { await page.fill("#note-form input[name=title]", "Shape"); await page.fill("#note-form textarea[name=body]", "4-4-2 out of possession"); await page.locator("#note-form button[data-variant=primary]").click(); });
  await step("borderless", () => page.click("#border"));
  await step("no dividers", () => page.click("#dividers"));
  await step("mobile", () => page.click("#mobile"));
  return seen;
}
