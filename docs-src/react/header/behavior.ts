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
  const menu = (example: string) => page.locator(`[data-example="${example}"] button[data-menu]`);
  for (const size of [desktop, phone]) {
    await page.setViewportSize(size);
    for (const example of size === desktop ? ["narrow"] : ["wide", "end", "narrow"]) {
      await step(`${size.width}px ${example} Menu`, async () => { await menu(example).scrollIntoViewIfNeeded(); await menu(example).click(); });
      await step(`${size.width}px ${example} escape`, () => page.keyboard.press("Escape"));
    }
  }
  await page.setViewportSize(desktop);
  return seen;
}
