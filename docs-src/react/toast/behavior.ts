// Run in both editions by tools/react-docs-check.ts; observations must agree.
// Where the page's overlays open (see ../surfaces.ts), at desktop and phone
// widths. Restores the viewport.
import type { Page } from "playwright";
import { surfaces } from "../surfaces";

const widths = (page: Page) => [page.viewportSize()!, { width: 390, height: 800 }];

// Toasts with a duration dismiss themselves: measure the persistent one
// (duration="0") through the positions, the timed one right after opening.
export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const [desktop, phone] = widths(page);
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)}`); };
  for (const size of [desktop, phone]) {
    await page.setViewportSize(size);
    await step(`${size.width}px show`, () => page.getByRole("button", { name: "Show toast" }).click());
    for (const position of ["bottom-left", "bottom-center", "top-right", "top-left", "top-center", "bottom-right"]) {
      await step(`${size.width}px ${position}`, () => page.selectOption("#toast-pos", position));
    }
    await step(`${size.width}px success stacks`, () => page.getByRole("button", { name: "Success toast" }).click());
    await step(`${size.width}px dismiss`, async () => {
      for (const id of ["dt-b", "dt-a"]) {
        const close = page.locator(`#${id}:popover-open button.close`);
        if (await close.count()) await close.click();
      }
    });
  }
  await page.setViewportSize(desktop);
  return seen;
}
