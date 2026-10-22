// Run in both editions by tools/react-docs-check.ts; observations must agree.
// Leaves the viewport and the rail cookie as it found them: both editions
// run in one context.
import type { Page } from "playwright";
import { surfaces } from "../../surfaces";

const observe = (page: Page) =>
  page.evaluate(() => {
    const layout = document.querySelector("m-sidebar-layout")!;
    const flags = ["mobile", "rail", "can-rail"].filter((f) => layout.hasAttribute(`data-m-sidebar-${f}`));
    const active = document.activeElement as HTMLElement;
    const panel = document.querySelector("m-sidebar")!;
    const main = document.querySelector("[data-sidebar-main]") as HTMLElement;
    const open = [...document.querySelectorAll("[popover]")].filter((p) => p.matches(":popover-open")).map((p) => p.id);
    return [
      `layout ${layout.getAttribute("variant")} [${flags}]`,
      `toggle ${document.querySelector("#sidebar-toggle")!.getAttribute("aria-expanded")}`,
      `panel ${panel.matches(":popover-open") ? "open" : "closed"} in ${panel.parentElement!.tagName} [${["popover", "role", "aria-modal", "aria-label"].map((a) => panel.getAttribute(a))}] main ${main.inert ? "inert" : "live"}`,
      `page "${document.querySelector("#page-title")!.textContent}" / "${document.querySelector("#breadcrumb")!.textContent}" / "${document.querySelector("#page-description")!.textContent}"`,
      `current ${document.querySelector("m-sidebar [aria-current]")?.getAttribute("href")}`,
      `focus ${active === document.body ? "body" : active.id || `${active.tagName} ${active.getAttribute("aria-label") ?? active.textContent?.trim().slice(0, 16)}`}`,
      `hash ${location.hash}`,
      `workspace ${document.querySelector("#workspace-name")!.textContent}`,
      `popovers [${open}]`,
      `feedback "${document.querySelector("#feedback")!.textContent}"`,
    ].join(" | ");
  });

export default async function (page: Page): Promise<string[]> {
  const seen: string[] = [];
  const viewport = page.viewportSize()!;
  const step = async (label: string, act: () => Promise<unknown>) => { await act(); await page.waitForTimeout(50); seen.push(`${label}: ${await surfaces(page)} | ${await observe(page)}`); };
  seen.push(`initial: ${await surfaces(page)} | ${await observe(page)}`);
  await step("overview", () => page.click("m-sidebar a[href='#home']"));
  await step("subnav link", () => page.click("m-sidebar a[href='#website']"));
  await step("disabled reports", () => page.click("m-sidebar [aria-label='Reports']", { force: true }));
  await step("collapse projects", () => page.click("m-sidebar summary"));
  await step("collapse to rail", () => page.click("#sidebar-toggle"));
  await step("rail link", () => page.click("m-sidebar a[href='#people']"));
  await step("expand", () => page.click("#sidebar-toggle"));
  await step("workspace menu", () => page.click("[popovertarget='workspace-menu']"));
  await step("switch workspace", () => page.click("[data-workspace='Personal']"));
  await step("account menu", () => page.click("[popovertarget='account-menu']"));
  await step("profile", () => page.click("[data-account='Profile']"));
  await step("help", () => page.click("#help-button"));
  await step("new project", () => page.click("#new-project"));
  await step("reference button", () => page.click("#reference-button"));
  await step("mobile", () => page.setViewportSize({ width: 390, height: 800 }));
  await step("open panel", () => page.click("#sidebar-toggle"));
  await step("link closes panel", () => page.click("m-sidebar a[href='#inbox']"));
  await step("reopen, close button", async () => { await page.click("#sidebar-toggle"); await page.click("#close-sidebar"); });
  await step("reopen, escape", async () => { await page.click("#sidebar-toggle"); await page.keyboard.press("Escape"); });
  await step("desktop", () => page.setViewportSize(viewport));
  await page.context().clearCookies();
  return seen;
}
