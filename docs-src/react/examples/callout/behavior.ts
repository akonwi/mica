// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const callouts = [...document.querySelectorAll("m-callout")].map((c) => `${c.getAttribute("variant")}${(c as HTMLElement).hidden ? " hidden" : ""} "${c.querySelector("h3")?.textContent ?? ""}"`);
    const active = document.activeElement as HTMLElement;
    return `${callouts.join(", ")} | announce "${document.querySelector("#announcement")!.textContent}" | dialog ${document.querySelector("dialog")!.open} | focus ${active === document.body ? "body" : active.id || active.textContent?.trim()} | body ${[...document.body.attributes].map((a) => a.name).filter((n) => n !== "data-example" && n !== "data-hydrated").join(",")}`;
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("retry", () => page.getByRole("button", { name: "Try again" }).click());
  await step("dismiss", () => page.getByRole("button", { name: "Dismiss saved confirmation" }).click());
  await step("save", () => page.click("#save"));
  await step("plans", () => page.getByRole("button", { name: "View plans" }).click());
  // WebKit moves focus out of a closing dialog a beat after it closes.
  await step("close", async () => { await page.keyboard.press("Escape"); await page.waitForTimeout(100); });
  await step("icons off", () => page.click("#icons"));
  await step("narrow", () => page.click("#narrow"));
  return seen;
}
