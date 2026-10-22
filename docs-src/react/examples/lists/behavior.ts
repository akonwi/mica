// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const notes = [...document.querySelectorAll("#notes > li")].map((li) => {
      const form = li.querySelector("form");
      return form ? `[editing: ${form.querySelector("label")!.textContent} "${form.querySelector("textarea")!.value.slice(0, 20)}"]` : `${li.querySelector("p")!.textContent!.slice(0, 24)}… (${li.querySelector("[data-list-meta] span")!.textContent}${li.querySelector("p a") ? ", mention" : ""})`;
    });
    const fresh = document.querySelector("#new-editor form label")?.textContent;
    const active = document.activeElement as HTMLElement;
    const dialogs = [...document.querySelectorAll("dialog")].filter((d) => d.open).map((d) => d.querySelector("h2")!.textContent);
    const dividers = [...document.querySelectorAll("[data-list]")].map((l) => l.getAttribute("data-dividers") ?? "-").join("");
    return [
      notes.join(" / "),
      `new ${fresh ?? "-"}`,
      `add ${(document.querySelector("#add") as HTMLButtonElement).disabled ? "disabled" : "enabled"}`,
      `empty ${(document.querySelector("#empty") as HTMLElement).hidden ? "hidden" : "shown"}`,
      `status "${document.querySelector("#status")!.textContent}"`,
      `focus ${active === document.body ? "body" : active.id || active.getAttribute("aria-label") || active.textContent?.trim()}`,
      `dialogs [${dialogs.join(",")}]`,
      `dividers ${dividers}`,
      `access ${[...document.querySelectorAll("button")].find((b) => /^Can (edit|view)$/.test(b.textContent!))!.textContent}`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("edit second", () => page.getByRole("button", { name: "Edit note from Today, 4:35 PM" }).click());
  await step("cancel", () => page.getByRole("button", { name: "Cancel" }).click());
  await step("edit and save", async () => { await page.getByRole("button", { name: "Edit note from Today, 3:18 PM" }).click(); await page.fill("#note-text", "Corners: mark the far post."); await page.getByRole("button", { name: "Save changes" }).click(); });
  await step("add", () => page.click("#add"));
  await step("submit new", async () => { await page.fill("#note-text", "Fresh note"); await page.getByRole("button", { name: "Add note", exact: true }).last().click(); });
  await step("delete first", () => page.getByRole("button", { name: "Delete note from Just now" }).click());
  await step("confirm delete", () => page.click("#confirm-delete"));
  await step("mention", () => page.locator("#notes a.mention").click());
  await step("close preview", () => page.keyboard.press("Escape"));
  await step("access", () => page.getByRole("button", { name: "Can edit" }).click());
  await step("no dividers", () => page.selectOption("#treatment", "spacing"));
  for (const time of ["Today, 4:42 PM", "Today, 4:35 PM", "Today, 3:18 PM"]) {
    await page.getByRole("button", { name: `Delete note from ${time}` }).click();
    await page.click("#confirm-delete");
  }
  seen.push(`all deleted: ${await surfaces(page)} | ${await observe(page)}`);
  return seen;
}
