// Run in both editions by tools/react-docs-check.ts; observations must agree.
// The open surfaces' geometry (a dialog placed inside a layout stack once
// lost its centering). Restores the viewport.
import type { Page } from "playwright";
import { surfaces } from "../surfaces";

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const viewport = page.viewportSize()!;
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)}`); };
  for (const [width, height] of [[viewport.width, viewport.height], [390, 800]]) {
    await page.setViewportSize({ width, height });
    for (const name of ["Open modal", "Open drawer", "Open form drawer"]) {
      await step(`${width}px ${name}`, () => page.getByRole("button", { name, exact: true }).click());
      await step(`${width}px ${name}, escape`, () => page.keyboard.press("Escape"));
    }
  }
  await page.setViewportSize(viewport);
  return seen;
}
