// Run in both editions by tools/react-docs-check.ts; observations must agree.
// Where the page's overlays open (see ../surfaces.ts), at desktop and phone
// widths. Restores the viewport.
import type { Page } from "playwright";
import { surfaces } from "../surfaces";

const widths = (page: Page) => [page.viewportSize()!, { width: 390, height: 800 }];

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const [desktop, phone] = widths(page);
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)}`); };
  for (const size of [desktop, phone]) {
    await page.setViewportSize(size);
    await step(`${size.width}px open`, () => page.getByRole("button", { name: "More actions" }).click());
    await step(`${size.width}px submenu`, () => page.getByRole("menuitem", { name: "More documentation" }).click());
    // Back shows on phones, where the submenu takes the parent's place;
    // on desktop, Left Arrow returns.
    await step(`${size.width}px back`, () => size === phone ? page.getByRole("menuitem", { name: "← Back" }).click() : page.keyboard.press("ArrowLeft"));
    await step(`${size.width}px escape`, () => page.keyboard.press("Escape"));
  }
  await page.setViewportSize(desktop);
  return seen;
}
