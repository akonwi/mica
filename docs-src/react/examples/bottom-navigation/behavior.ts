// Run in both editions by tools/react-docs-check.ts; observations must agree.
import type { Page } from "playwright";

const observe = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement;
    const projects = [...document.querySelectorAll("#projects strong")].map((s) => s.textContent);
    return [
      `current ${(document.querySelector("[data-bottom-nav] [aria-current]") as HTMLElement | null)?.dataset.destination}`,
      `h1 "${document.querySelector("h1")!.textContent}" / "${document.querySelector(".lead")!.textContent}"`,
      `focus ${active === document.body ? "body" : `${active.tagName} ${active.textContent?.trim().slice(0, 16)}`}`,
      `projects ${projects.length} first "${projects[0]}"`,
      `icons ${document.querySelectorAll(".icon-wrap").length}`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await observe(page)}`); };
  seen.push(`initial: ${await observe(page)}`);
  for (const id of ["inbox", "home", "settings", "projects"]) await step(`go ${id}`, () => page.click(`[data-destination="${id}"]:not(header *)`));
  await step("modified click", () => page.click('[data-bottom-nav] [data-destination="home"]', { modifiers: ["Shift"] }).then(() => page.bringToFront().catch(() => {})));
  await step("new project", () => page.click("#new-project"));
  await step("new project again", () => page.click("#new-project"));
  return seen;
}
