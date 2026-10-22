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
    for (const name of ["Menu", "Popover"]) {
      await step(`${size.width}px ${name}`, () => page.locator('[data-example="example"]').getByRole("button", { name, exact: true }).click());
      await step(`${size.width}px ${name} escape`, () => page.keyboard.press("Escape"));
    }
    await step(`${size.width}px menu item closes`, async () => {
      await page.locator('[data-example="example"]').getByRole("button", { name: "Menu", exact: true }).click();
      await page.getByRole("button", { name: "Duplicate" }).click();
    });
  }
  await page.setViewportSize(desktop);
  return seen;
}
