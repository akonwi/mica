// Run in both editions by tools/react-docs-check.ts; observations must agree.
// Where the page's overlays open (see ../surfaces.ts), at desktop and phone
// widths. Restores the viewport.
import type { Page } from "playwright";
import { surfaces } from "../surfaces";

const widths = (page: Page) => [page.viewportSize()!, { width: 390, height: 800 }];

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const [desktop, phone] = widths(page);
  const input = page.getByRole("combobox", { name: "Language" });
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); seen.push(`${label}: ${await surfaces(page)} | value "${await input.inputValue()}"`); };
  for (const size of [desktop, phone]) {
    await page.setViewportSize(size);
    await step(`${size.width}px focus`, async () => { await input.fill(""); await input.focus(); });
    await step(`${size.width}px type`, () => input.pressSequentially("r"));
    await step(`${size.width}px arrow`, () => input.press("ArrowDown"));
    await step(`${size.width}px no match`, () => input.fill("zzz"));
    await step(`${size.width}px choose`, async () => { await input.fill("s"); await page.getByRole("option", { name: "Swift" }).click(); });
    await step(`${size.width}px escape`, async () => { await input.fill("g"); await input.press("Escape"); });
  }
  await page.setViewportSize(desktop);
  return seen;
}
