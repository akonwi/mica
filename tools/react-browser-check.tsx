// Browser check for the React layer: SSR → hydrate → lazy enhancement.
// Builds the package (react/), server-renders a fixture through the
// published `@akonwi/mica/react` export, bundles the client with code
// splitting and React's development build (so hydration warnings surface),
// then in Chromium and WebKit, with avatar.js loaded lazily and eagerly:
//   - hydration produces no errors or warnings, including a Suspense
//     boundary that hydrates after avatar.js upgraded its avatar;
//   - the markup is styled by mica.css (computed gap);
//   - avatar.js stays out of the entry chunk, registers, and paints only
//     seeded avatars.
import { chromium, webkit } from "playwright";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { prerender } from "react-dom/static";

const root = resolve(import.meta.dir, "..");
const assert = (v: unknown, message: string) => { if (!v) throw new Error(message); };

const build = Bun.spawnSync([process.execPath, "run", "build:react"], { cwd: root, stdout: "ignore", stderr: "inherit" });
assert(build.exitCode === 0, "build:react failed");
// Only now import the fixture: it resolves @akonwi/mica/react to the fresh build.
const { App } = await import("./react-fixtures/app.tsx");

const out = mkdtempSync(join(tmpdir(), "mica-react-check-"));
const bundle = await Bun.build({
  entrypoints: [join(import.meta.dir, "react-fixtures/client.tsx")],
  outdir: join(out, "dist"),
  splitting: true,
  format: "esm",
  target: "browser",
  define: { "process.env.NODE_ENV": '"development"' },
});
assert(bundle.success, `client bundle failed: ${bundle.logs.join("\n")}`);
const texts = await Promise.all(bundle.outputs.map(async (o) => ({ kind: o.kind, text: await o.text() })));
const defines = (t: string) => /customElements\.define\(\s*["']m-avatar["']/.test(t);
assert(!defines(texts.find((o) => o.kind === "entry-point")!.text), "avatar.js leaked into the entry chunk");
assert(texts.some((o) => o.kind === "chunk" && defines(o.text)), "avatar.js not found in a lazy chunk");

const { prelude } = await prerender(<App />);
const markup = await new Response(prelude).text();
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/mica.css"></head>
<body><div id="root">${markup}</div><script type="module" src="/dist/client.js"></script></body></html>`;
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/") return new Response(html, { headers: { "content-type": "text/html" } });
    if (path === "/mica.css") return new Response(Bun.file(join(root, "mica.css")));
    const file = Bun.file(join(out, path));
    return (await file.exists()) ? new Response(file) : new Response("not found", { status: 404 });
  },
});

try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const mode of ["lazy", "eager"] as const) {
        const page = await browser.newPage();
        const problems: string[] = [];
        page.on("console", (m) => {
          // React's dev build advertises DevTools on every page; not a problem.
          if ((m.type() === "error" || m.type() === "warning") && !m.text().includes("React DevTools")) problems.push(m.text());
        });
        page.on("pageerror", (e) => problems.push(String(e)));
        await page.goto(`http://localhost:${server.port}/${mode === "eager" ? "?eager" : ""}`);
        const label = `${engine.name()} ${mode}`;
        await page.waitForFunction(
          () => customElements.get("m-avatar") && ["blob", "late"].every((id) => document.getElementById(id)!.style.length > 0),
          null,
          { timeout: 5000 },
        );
        // let the late boundary finish hydrating before reading problems
        await page.waitForFunction(() => document.getElementById("late")!.textContent === "LH");
        await page.waitForTimeout(250);
        const state = await page.evaluate(() => ({
          errors: (window as any).__errors as string[],
          gap: getComputedStyle(document.getElementById("stack")!).rowGap,
          spaceLg: (() => {
            const probe = document.createElement("div");
            probe.style.width = "var(--space-lg)";
            document.body.append(probe);
            const w = getComputedStyle(probe).width;
            probe.remove();
            return w;
          })(),
          plainPainted: document.getElementById("plain")!.style.length > 0,
          list: document.querySelector("ol[data-list][role=list]") !== null,
        }));
        assert(!state.errors.length && !problems.length, `${label}: hydration problems: ${[...state.errors, ...problems].join(" | ")}`);
        assert(state.gap === state.spaceLg, `${label}: VStack gap ${state.gap} != --space-lg ${state.spaceLg}`);
        assert(!state.plainPainted, `${label}: avatar without blobatar was painted`);
        assert(state.list, `${label}: List markup missing`);
        console.log(`react ${label}: hydrated clean, gap ${state.gap}, avatar.js registered`);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.stop(true);
}
