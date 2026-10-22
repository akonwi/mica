// React edition of the docs (docs/react/*.html), in Chromium and WebKit:
//   - every live example hydrates as its own root, with no console errors
//     or warnings (hydration mismatches surface as both) that the HTML
//     edition doesn't also log (those are the page's: reported, not failed);
//   - nothing in the page body needs a module the React edition doesn't
//     load (every enhanced component must be a React example);
//   - every relative link inside an island resolves (islands render after
//     the page's links are rebased, so theirs are written for docs/react/);
//   - each example looks like the HTML edition's, pixel for pixel
//     (screenshots of the same data-example element on both pages; an
//     example app, examples/<name>, is compared whole);
//   - the JSX | HTML switches move together;
//   - behavior: docs-src/react/<slug>/behavior.ts, when present, default-
//     exports (page) => observation lines. It runs against each edition from
//     a fresh load; the lines must match step for step. Steps must leave
//     shared state (viewport, cookies) as they found it: both editions run
//     in one browser context. A page or app that opens overlays records
//     where they land with surfaces() (docs-src/react/surfaces.ts): the
//     pixel check only ever sees them closed.
// Needs the docs built (bun run docs:build). Serves the repo itself.
//   bun tools/react-docs-check.ts [slug…]   (ENGINE=chromium|webkit, TRACE=1)
import { chromium, webkit, type Browser, type Page } from "playwright";
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const root = resolve(import.meta.dir, "..");
class Stall extends Error {}
const assert = (value: unknown, message: string) => { if (!value) throw new Error(message); };
const trace = (...args: unknown[]) => { if (process.env.TRACE) console.log("  ·", ...args); };
const only = process.argv.slice(2);
// Pages (docs/react/<slug>.html) and example apps (docs/react/examples/<name>.html, slug "examples/<name>").
const htmlIn = (dir: string) => existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)) : [];
const slugs = [...htmlIn("docs/react"), ...htmlIn("docs/react/examples").map((name) => `examples/${name}`)]
  .filter((slug) => !only.length || only.includes(slug))
  .sort();
assert(slugs.length, "no React docs pages (run bun run docs:build)");

// 127.0.0.1, not localhost: macOS resolves localhost to ::1 first, and
// WebKit's requests then intermittently hang (goto never reaches load).
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const file = Bun.file(join(root, decodeURIComponent(new URL(req.url).pathname)));
    if (!(await file.exists())) return new Response("not found", { status: 404 });
    // Bytes, uncached (as tools/snapshot.ts serves): revisits revalidated
    // streamed files and requests intermittently never completed.
    return new Response(await file.bytes(), { headers: { "Content-Type": file.type, "Cache-Control": "no-store" } });
  },
});
const url = (path: string) => `http://127.0.0.1:${server.port}/${path}`;

// Hosts whose module the React edition only loads through React components.
const ENHANCED = "m-tabs:not(.code-switch), m-combobox, m-command-palette, m-menu, m-header, m-breadcrumb-overflow, m-table-scroll, m-avatar[blobatar], m-field, dialog[data-drawer], m-toast-region";

const SHELL_SCRIPTS = ["/sidebar.js", "/tabs.js", "/docs/code-switch.js", "/docs/search.js", "/docs/appearance.js"];

// Modules loaded, fonts ready, and no transition mid-flight (select() and
// enhancement animate state changes).
const settle = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await document.fonts.ready;
    const running = () => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity);
    for (let i = 0; i < 50 && running().length; i++) await Promise.all(running().map((a) => a.finished.catch(() => {})));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
};

function diff(a: Buffer, b: Buffer): { pixels: number; size: string } {
  const one = PNG.sync.read(a);
  const two = PNG.sync.read(b);
  if (one.width !== two.width || one.height !== two.height) return { pixels: Infinity, size: `${one.width}x${one.height} vs ${two.width}x${two.height}` };
  return { pixels: pixelmatch(one.data, two.data, undefined, one.width, one.height, { threshold: 0.1 }), size: `${one.width}x${one.height}` };
}

// The same example sits at different fractional page offsets in the two
// editions (code switches change the heights above it), and text
// rasterizes differently at different subpixel positions. Pin it to the
// viewport origin at its laid-out width, so both render on the same grid.
// Its height is fractional, so its last pixel row blends with whatever is
// behind it, which differs between editions: an opaque backdrop goes there.
async function shoot(page: Page, selector: string): Promise<Buffer> {
  await page.locator(selector).evaluate((el: HTMLElement) => {
    const width = el.getBoundingClientRect().width;
    el.dataset.checkStyle = el.getAttribute("style") ?? "";
    el.style.cssText += `;position:fixed;inset:0 auto auto 0;inline-size:${width}px;margin:0;z-index:2147483647;background:var(--color-surface)`;
    const backdrop = document.createElement("div");
    backdrop.id = "check-backdrop";
    backdrop.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:var(--color-surface)";
    document.body.append(backdrop);
  });
  await settle(page);
  // Playwright's wait for a "stable" element occasionally never ends (no
  // animation frames arrive); that's the harness, so it's a stall, retried.
  const shot = await page.locator(selector).screenshot({ animations: "disabled", timeout: 15_000 })
    .catch((error) => { throw error?.name === "TimeoutError" ? new Stall(`screenshot of ${selector}: ${String(error).split("\n")[0]}`) : error; });
  await page.locator(selector).evaluate((el: HTMLElement) => {
    el.setAttribute("style", el.dataset.checkStyle!);
    if (!el.getAttribute("style")) el.removeAttribute("style");
    delete el.dataset.checkStyle;
    document.getElementById("check-backdrop")!.remove();
  });
  return shot;
}

/** One page in one browser: hydration, stray markup, switches, pixels. */
async function checkPage(browser: Browser, slug: string): Promise<string> {
  const engine = browser.browserType();
  // One page, navigated between editions: with two pages open, WebKit and
  // Chromium can starve the one behind of animation frames, and every wait
  // on them (settle, screenshot stability) hangs.
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" })).newPage();
  const reactPath = `docs/react/${slug}.html`;
  // An example app's HTML version is examples/<name>.html at the root.
  const htmlPath = slug.startsWith("examples/") ? `${slug}.html` : `docs/${slug}.html`;
  let edition: "react" | "html" = "react";
  // Errors and warnings, by edition. One the HTML edition logs too comes
  // from the page or a module, not from React: it's reported, not failed.
  const problems = { react: [] as string[], html: [] as string[] };
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") problems[edition].push(m.text()); });
  page.on("pageerror", (e) => problems[edition].push(String(e)));
  // Only the shell's scripts and the React bundle: an HTML-edition script
  // (a module, a site script) would enhance or drive the islands itself
  // and hide whether React does.
  const scripts: string[] = [];
  page.on("request", (r) => { if (edition === "react" && r.resourceType() === "script") scripts.push(new URL(r.url()).pathname); });
  const open = async (to: "react" | "html") => {
    edition = to;
    trace(slug, "goto", to);
    await page.goto(url(to === "react" ? reactPath : htmlPath));
    if (to === "react") {
      await page.waitForFunction(() => [...document.querySelectorAll("[data-example]")].every((e) => e.hasAttribute("data-hydrated")), null, { timeout: 5000 })
        .catch(() => { throw new Error("not every example hydrated"); });
      await page.waitForFunction(() => !document.querySelector("[data-m-pending]"), null, { timeout: 5000 })
        .catch(() => { throw new Error("an example kept data-m-pending"); });
    }
    await settle(page);
  };

  await open("react");
  const keys = await page.locator("[data-example]").evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.example!));
  const stray = await page.evaluate((selector) =>
    [...document.querySelectorAll(`#main :is(${selector})`)].filter((e) => !e.closest("[data-example]")).map((e) => e.outerHTML.slice(0, 80)), ENHANCED);
  assert(!stray.length, `enhanced markup outside a React example: ${stray.join(" | ")}`);
  const foreign = scripts.filter((path) => !SHELL_SCRIPTS.includes(path) && !path.startsWith("/docs/react/assets/"));
  assert(!foreign.length, `scripts outside the React edition: ${foreign.join(", ")}`);
  // Islands render after the page's links are rebased: theirs are written
  // for docs/react/ and must resolve there.
  const links = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-example] [href], [data-example] [src]")]
    .map((e) => e.getAttribute("href") ?? e.getAttribute("src")!)
    .filter((u) => u && !/^([a-z][a-z0-9+.-]*:|#|\?)/i.test(u))
    .map((u) => new URL(u, location.href).pathname))]);
  const broken: string[] = [];
  for (const path of links) if ((await fetch(url(path.slice(1)))).status !== 200) broken.push(path);
  assert(!broken.length, `island links that don't resolve: ${broken.join(", ")}`);

  // Pixels: each example, then the same element in the HTML edition. An
  // example app's island is its whole body: whole pages are compared.
  const shots = async () => {
    const out = new Map<string, Buffer>();
    for (const key of keys) {
      trace(slug, edition, key, "shoot");
      out.set(key, key === "app" && slug.startsWith("examples/") ? await whole(page) : await shoot(page, `[data-example="${key}"]`));
    }
    return out;
  };
  const react = await shots();

  // JSX | HTML switches move together.
  const switches = await page.locator("m-tabs.code-switch").count();
  if (switches > 1) {
    await page.locator("m-tabs.code-switch").first().locator("nav button").nth(1).click();
    await page.waitForFunction(() => [...document.querySelectorAll<any>("m-tabs.code-switch")].every((t) => t.selectedIndex === 1), null, { timeout: 2000 })
      .catch(() => { throw new Error("code switches didn't follow"); });
  }

  await open("html");
  const html = await shots();
  for (const key of keys) {
    const d = diff(html.get(key)!, react.get(key)!);
    if (d.pixels > 0) {
      const file = (side: string) => join("/tmp", `react-docs-${engine.name()}-${slug.replace("/", "-")}-${key}-${side}.png`);
      await Bun.write(file("html"), html.get(key)!);
      await Bun.write(file("react"), react.get(key)!);
      throw new Error(`example "${key}" differs from the HTML edition: ${d.pixels} px (${d.size}); see ${file("*")}`);
    }
  }

  // Behavior: the page's steps, observed in both editions, must agree.
  const behaviorFile = join(root, "docs-src/react", slug, "behavior.ts");
  let behaved = "";
  if (existsSync(behaviorFile)) {
    const steps: (page: Page) => Promise<string[]> = (await import(behaviorFile)).default;
    await open("html"); // fresh: the shots pinned and restyled elements
    trace(slug, "behavior", "html");
    const expected = await steps(page);
    await open("react");
    trace(slug, "behavior", "react");
    const actual = await steps(page);
    for (const line of expected) trace(slug, "observed", line);
    const at = expected.findIndex((line, i) => line !== actual[i]);
    assert(at === -1 && expected.length === actual.length, `behavior differs from the HTML edition at step ${at + 1}:\n    html:  ${expected[at]}\n    react: ${actual[at]}`);
    behaved = `, ${expected.length} behavior step(s) agree`;
  }
  const reactOnly = [...new Set(problems.react.filter((text) => !problems.html.includes(text)))];
  assert(!reactOnly.length, `console (React edition only): ${reactOnly.join(" | ")}`);
  const shared = [...new Set(problems.react.filter((text) => problems.html.includes(text)))];
  const note = shared.length ? `; both editions logged: ${shared.join(" | ")}` : "";
  // The caller closes the context (bounded: WebKit's close can hang).
  return `${keys.length} example(s) hydrated, ${keys.length} match the HTML edition, ${switches} code switch(es)${behaved}${note}`;
}

// A whole page, one viewport at a time, stacked. (WebKit's fullPage shot,
// or resizing the viewport to the document, leaves the browser unable to
// open another context.)
async function whole(page: Page): Promise<Buffer> {
  const { height: view } = page.viewportSize()!;
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const out = new PNG({ width: page.viewportSize()!.width, height });
  for (let top = 0; top < height; top += view) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    await settle(page);
    const shot = PNG.sync.read(await page.screenshot({ animations: "disabled" }));
    const scrolled = await page.evaluate(() => window.scrollY); // the last segment clamps
    PNG.bitblt(shot, out, 0, top - scrolled, shot.width, Math.min(view, height - top), 0, top);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return PNG.sync.write(out);
}

// One process per engine (as each engine launches once in tools/snapshot.ts
// and react-browser-check.tsx): the parent runs them in turn.
if (!process.env.ENGINE) {
  server.stop(true);
  let failed = false;
  for (const engine of ["chromium", "webkit"]) {
    const child = Bun.spawn([process.execPath, import.meta.path, ...only], { env: { ...process.env, ENGINE: engine }, stdio: ["inherit", "inherit", "inherit"] });
    if ((await child.exited) !== 0) failed = true;
  }
  process.exit(failed ? 1 : 0);
}

const engine = { chromium, webkit }[process.env.ENGINE as "chromium" | "webkit"];
assert(engine, `ENGINE must be chromium or webkit, not ${process.env.ENGINE}`);
let failures = 0;
const browser = await engine.launch();
try {
  for (const slug of slugs) {
    const label = `${engine.name()} ${slug}`;
    // A context per page. The watchdog turns a stall into a failure
    // instead of a hang; a stall (never an assertion) gets one more
    // attempt, said out loud.
    for (let attempt = 1; ; attempt++) {
      let watchdog: Timer | undefined;
      try {
        await Promise.race([
          new Promise((_, reject) => { watchdog = setTimeout(() => reject(new Stall("stalled for 90s (TRACE=1 shows the last step)")), 90_000); }),
          (async () => console.log(`${label}: ${await checkPage(browser, slug)}`))(),
        ]);
        break;
      } catch (error) {
        if (error instanceof Stall && attempt < 2) {
          console.error(`${label}: ${error.message}; retrying`);
          continue;
        }
        failures++;
        console.error(`${label}: FAIL ${(error as Error).message}`);
        break;
      } finally {
        clearTimeout(watchdog);
        await Promise.race([Promise.all(browser.contexts().map((c) => c.close().catch(() => {}))), Bun.sleep(5000)]);
      }
    }
  }
} finally {
  await Promise.race([browser.close().catch(() => {}), Bun.sleep(5000)]);
  server.stop(true);
}
if (failures) {
  console.error(`${failures} failure(s)`);
  process.exit(1);
}
