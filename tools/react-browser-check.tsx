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
const { Fight, Interactive } = await import("./react-fixtures/interactive.tsx");
const { Enhanced } = await import("./react-fixtures/enhanced.tsx");
const { gatedReady } = await import("./react-fixtures/gated.tsx");
const { Shell } = await import("./react-fixtures/shell.tsx");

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

const page = async (tree: React.ReactNode) => {
  const markup = await new Response((await prerender(tree)).prelude).text();
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/mica.css"></head>
<body><div id="root">${markup}</div><script type="module" src="/dist/client.js"></script></body></html>`;
};
const pages: Record<string, string> = {
  "/": await page(<App />),
  "/interactive": await page(<Interactive />),
  "/fight": await page(<Fight />),
  "/enhanced": await page(<Enhanced />),
  "/shell": await page(<Shell />),
};
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (pages[path]) return new Response(pages[path], { headers: { "content-type": "text/html" } });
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
        await page.waitForFunction(
          () => ["scroll", "late-scroll"].every((id) => document.getElementById(id)!.hasAttribute("data-m-overflow-right")),
          null,
          { timeout: 5000 },
        );
        await page.waitForFunction(
          () => ["tabs-main", "tabs-late"].every((id) => (document.getElementById(id) as any).selectedIndex === 1),
          null,
          { timeout: 5000 },
        );
        // Gated modules: enhanced in the root and in the late boundary, with
        // no hydration mismatch (asserted with the problems below).
        await page.waitForFunction(gatedReady, ["main", "late"], { timeout: 5000 });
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
        console.log(`react ${label}: hydrated clean, gap ${state.gap}, avatar/table/tabs registered, combobox/menu/command/header/sidebar gated through hydration`);
        await page.close();
      }

      // --- interactive: native state ⇄ React state ------------------------
      const watch = (p: import("playwright").Page) => {
        const problems: string[] = [];
        p.on("console", (m) => {
          if ((m.type() === "error" || m.type() === "warning") && !m.text().includes("React DevTools")) problems.push(m.text());
        });
        p.on("pageerror", (e) => problems.push(String(e)));
        return problems;
      };
      const logOf = (p: import("playwright").Page, prefix: string) =>
        p.evaluate((prefix) => ((window as any).__log as string[]).filter((e) => e.startsWith(prefix)), prefix);
      const until = async (p: import("playwright").Page, fn: string, message: string) => {
        try { await p.waitForFunction(fn, null, { timeout: 3000 }); } catch { throw new Error(`${engine.name()}: ${message}`); }
      };
      for (const strict of [false, true]) {
        const name = `${engine.name()}${strict ? " strict" : ""}`;
        const q = strict ? "?strict" : "";
      {
        const p = await browser.newPage();
        const problems = watch(p);
        await p.goto(`http://localhost:${server.port}/interactive${q}`);
        await until(p, `window.__hydrated && customElements.get("m-field") && document.getElementById("mixed").indeterminate`, "hydration + field.js + indeterminate");

        // uncontrolled dialog: trigger, Esc, form method=dialog, corner dismiss
        const plain = p.locator('dialog[data-testid="plain"]');
        for (const close of [() => p.keyboard.press("Escape"), () => p.click("#plain-cancel"), () => plain.locator("button.close").click()]) {
          await p.click("#plain-trigger");
          await until(p, `document.querySelector('dialog[data-testid="plain"]').open`, "plain dialog did not open");
          await close();
          await until(p, `!document.querySelector('dialog[data-testid="plain"]').open`, "plain dialog did not close");
        }
        await until(p, `window.__log.filter(e => e.startsWith("plain:")).length === 6`, "plain dialog reports");
        assert(JSON.stringify(await logOf(p, "plain:")) === JSON.stringify(["plain:true", "plain:false", "plain:true", "plain:false", "plain:true", "plain:false"]), `${name}: plain reports ${await logOf(p, "plain:")}`);

        // controlled dialog: prop opens without echo; command close reports; a rejecting parent wins
        await p.click("#ctl-open");
        await until(p, `document.getElementById("ctl").open && document.getElementById("ctl-state").textContent === "open"`, "controlled open via prop");
        assert((await logOf(p, "ctl:")).length === 0, `${name}: prop-driven open was echoed`);
        await p.click("#ctl-close");
        await until(p, `!document.getElementById("ctl").open`, "controlled close command");
        await p.click("#ctl-reject");
        await p.click("#ctl-open");
        await until(p, `document.getElementById("ctl").open`, "controlled reopen");
        await p.keyboard.press("Escape");
        await until(p, `window.__log.filter(e => e === "ctl:false").length === 2`, "Esc not reported");
        await p.waitForTimeout(100);
        assert(await p.evaluate(() => (document.getElementById("ctl") as HTMLDialogElement).open), `${name}: rejecting parent did not keep the dialog open`);
        await p.click("#ctl-accept");
        await until(p, `!document.getElementById("ctl").open`, "accept closes via prop");
        assert(JSON.stringify(await logOf(p, "ctl:")) === JSON.stringify(["ctl:false", "ctl:false"]), `${name}: ctl reports ${await logOf(p, "ctl:")}`);

        // drawer: data-drawer dialog, drawer.js active
        await p.click("#drawer-trigger");
        await until(p, `document.getElementById("drawer").open && document.getElementById("drawer").hasAttribute("data-drawer") && document.documentElement.hasAttribute("data-drawer-gestures")`, "drawer + drawer.js");
        await p.keyboard.press("Escape");
        await until(p, `!document.getElementById("drawer").open`, "drawer Esc");

        // popover: trigger, hide action, Esc, light dismiss. `toggle` events are
        // async and coalesced by spec, so each step waits for its report, as
        // any real interaction would.
        const popOpen = `document.getElementById("pop").matches(":popover-open")`;
        const popState = (s: string) => `document.getElementById("pop-state").textContent === "${s}"`;
        for (const close of [() => p.click("#pop-edit"), () => p.keyboard.press("Escape"), () => p.click("#view-state")]) {
          await p.click("#pop-trigger");
          await until(p, `${popOpen} && ${popState("open")}`, "popover open");
          await close();
          await until(p, `!${popOpen} && ${popState("closed")}`, "popover close");
        }
        assert(JSON.stringify(await logOf(p, "pop:")) === JSON.stringify(["pop:true", "pop:false", "pop:true", "pop:false", "pop:true", "pop:false"]), `${name}: pop reports ${await logOf(p, "pop:")}`);

        // accordion: exclusive; the sibling's native close is reported too
        assert(await p.evaluate(() => (document.getElementById("acc-b") as HTMLDetailsElement).open), `${name}: defaultOpen not server-rendered`);
        await p.click("#acc-a summary");
        await until(p, `document.getElementById("acc-a").open && !document.getElementById("acc-b").open && window.__log.includes("b:false")`, "exclusive accordion");
        assert(JSON.stringify([...await logOf(p, "a:"), ...await logOf(p, "b:")]) === JSON.stringify(["a:true", "b:false"]), `${name}: accordion reports`);

        // exclusive group controlled on the Accordion: switch, then close
        assert(await p.evaluate(() => (document.getElementById("sec-y") as HTMLDetailsElement).open), `${name}: group value not server-rendered`);
        await p.click("#sec-x summary");
        await until(p, `document.getElementById("section-state").textContent === "x" && document.getElementById("sec-x").open && !document.getElementById("sec-y").open`, "group switch");
        await p.waitForTimeout(100);
        assert(await p.evaluate(() => document.getElementById("section-state")!.textContent === "x"), `${name}: sibling close cleared the new selection`);
        await p.click("#sec-x summary");
        await until(p, `document.getElementById("section-state").textContent === "null" && !document.getElementById("sec-x").open`, "group close");
        assert(JSON.stringify(await logOf(p, "section:")) === JSON.stringify(["section:x", "section:null"]), `${name}: group reports ${await logOf(p, "section:")}`);
        // The race native exclusivity allows: the new item's open is reported,
        // then the old item's close arrives before React re-renders. Forced
        // deterministically: open y, then dispatch both toggles in one task.
        await p.click("#sec-x summary");
        await until(p, `document.getElementById("section-state").textContent === "x"`, "group reopen x");
        await p.evaluate(() => {
          const x = document.getElementById("sec-x")!, y = document.getElementById("sec-y") as HTMLDetailsElement;
          y.open = true; // natively closes x
          y.dispatchEvent(new Event("toggle"));
          x.dispatchEvent(new Event("toggle"));
        });
        await p.waitForTimeout(150);
        assert(await p.evaluate(() => document.getElementById("section-state")!.textContent === "y"), `${name}: a late sibling close cleared the new selection`);

        // segmented: native radio drives controlled value
        await p.click("label:has(> #seg-grid)"); // the radio is visually hidden; users click the segment
        await until(p, `document.getElementById("view-state").textContent === "grid" && document.querySelector('input[value="grid"]').checked`, "segmented");

        // field: field.js blocks the invalid submit, shows the matching error, wires aria
        await p.click("#submit");
        await until(p, `document.getElementById("email-missing").hasAttribute("active") && document.getElementById("email").getAttribute("aria-invalid") === "true" && document.activeElement.id === "email"`, "field.js validation");
        assert(!(await logOf(p, "submitted")).length, `${name}: invalid form submitted`);
        await p.fill("#email", "a@b.co");
        await p.click("#submit");
        await until(p, `window.__log.includes("submitted")`, "valid submit");

        const errors = await p.evaluate(() => (window as any).__errors as string[]);
        assert(!errors.length && !problems.length, `${name} interactive: ${[...errors, ...problems].join(" | ")}`);
        await p.close();
        console.log(`react ${name} interactive: dialog/drawer/popover/accordion/segmented/checkbox/field state in sync`);
      }

      // --- acting before hydration is adopted, not undone -----------------
      {
        const p = await browser.newPage();
        const problems = watch(p);
        await p.goto(`http://localhost:${server.port}/interactive?delay${strict ? "&strict" : ""}`);
        const native = await p.evaluate(() => "commandForElement" in HTMLButtonElement.prototype);
        await p.click("#acc-a summary");
        assert(await p.evaluate(() => (document.getElementById("acc-a") as HTMLDetailsElement).open), `${name}: native summary did nothing`);
        // last: an open modal makes the page behind it inert
        if (native) await p.click("#plain-trigger"); // native invoker, no React yet
        await p.evaluate(() => (window as any).__hydrate());
        await until(p, `window.__hydrated && window.__log.includes("a:true") && window.__log.includes("b:false")`, "pre-hydration accordion not adopted");
        if (native) {
          await until(p, `window.__log.includes("plain:true")`, "pre-hydration dialog not adopted");
          assert(await p.evaluate(() => (document.querySelector('dialog[data-testid="plain"]') as HTMLDialogElement).open), `${name}: hydration closed a dialog the user opened`);
        }
        await p.waitForTimeout(100);
        assert(await p.evaluate(() => (document.getElementById("acc-a") as HTMLDetailsElement).open), `${name}: hydration undid the user's toggle`);
        // not just the end state: the dialog must never have closed on the way
        assert(!(await logOf(p, "plain-close-event")).length, `${name}: hydration closed and reopened the user's dialog`);
        const errors = await p.evaluate(() => (window as any).__errors as string[]);
        assert(!errors.length && !problems.length, `${name} pre-hydration: ${[...errors, ...problems].join(" | ")}`);
        await p.close();
        console.log(`react ${name} pre-hydration: user's ${native ? "dialog and " : ""}accordion state adopted`);
      }
      }


      // --- JS-enhanced: modules own behavior, React drives and listens ----
      for (const strict of [false, true]) {
        const name = `${engine.name()}${strict ? " strict" : ""}`;
        const p = await browser.newPage();
        const problems = watch(p);
        await p.goto(`http://localhost:${server.port}/enhanced${strict ? "?strict" : ""}`);
        const sel = (id: string) => `document.getElementById("${id}").selectedIndex`;
        await until(p, `window.__hydrated && ${sel("tabs-plain")} === 1 && ${sel("tabs-ctl")} === 1`, "tabs selected through the element");
        const tabState = (s: string) => `document.getElementById("tab-state").textContent === "${s}"`;

        // tabs: user click reports; prop drives; rejecting parent wins; runtime tab works
        await p.click("#tabs-ctl >> text=A");
        await until(p, `${tabState("a")} && ${sel("tabs-ctl")} === 0`, "tab click");
        await p.click("#tabs-ctl >> text=B");
        await until(p, `${tabState("b")}`, "tab click b");
        await p.click("#tab-set-a");
        await until(p, `${sel("tabs-ctl")} === 0`, "tab via prop");
        assert(JSON.stringify(await logOf(p, "tab:")) === JSON.stringify(["tab:a", "tab:b"]), `${name}: prop-driven tab echoed ${await logOf(p, "tab:")}`);
        await p.click("#tab-reject");
        await p.click("#tabs-ctl >> text=B");
        await until(p, `window.__log.filter(e => e === "tab:b").length === 2`, "rejected click reported");
        await p.waitForTimeout(100);
        assert(await p.evaluate((s) => eval(s), `${sel("tabs-ctl")} === 0 && ${tabState("a")}`), `${name}: rejecting parent did not keep tab A`);
        await p.click("#tab-grow");
        await until(p, `document.querySelector("#tabs-ctl nav button:last-child").getAttribute("role") === "tab"`, "runtime tab enhanced");
        await p.click("#tabs-ctl >> text=C");
        await until(p, `${tabState("c")} && ${sel("tabs-ctl")} === 2 && !document.querySelector("#tabs-ctl > section:last-of-type").hidden`, "runtime tab selectable");
        await p.keyboard.press("Home");
        await until(p, `${tabState("a")}`, "keys after runtime tab");
        // A tab added and selected in the same commit (before the module's
        // structure observer runs) is selected, with only its panel shown.
        const only = (i: number) =>
          `[...document.querySelectorAll("#tabs-ctl > section")].map(s => s.hidden).join() === [0,1,2].map(j => j !== ${i}).join()`;
        await p.click("#tab-drop");
        await until(p, `document.querySelectorAll("#tabs-ctl nav button").length === 2 && ${sel("tabs-ctl")} === 0`, "tab dropped");
        await p.click("#tab-grow-select");
        await until(p, `${tabState("c")} && ${sel("tabs-ctl")} === 2 && ${only(2)}`, "tab added and selected in one commit");
        // The selected tab removed and re-added: the unchanged value applies again.
        await p.click("#tab-drop");
        await until(p, `document.querySelectorAll("#tabs-ctl nav button").length === 2 && ${tabState("c")}`, "selected tab dropped");
        await p.click("#tab-grow");
        await until(p, `${sel("tabs-ctl")} === 2 && ${only(2)}`, "value applies when its tab returns");

        // menu: popover state through the Popover; module roles; submenu
        await p.click("#more");
        await until(p, `document.getElementById("actions").matches(":popover-open") && window.__log.includes("menu:true") && document.getElementById("open-file").getAttribute("role") === "menuitem"`, "menu open + enhanced");
        await p.click("#reassign");
        await until(p, `document.getElementById("people").matches(":popover-open")`, "submenu");
        await p.click("#alex");
        await until(p, `window.__log.includes("alex") && !document.getElementById("actions").matches(":popover-open") && window.__log.includes("menu:false")`, "menu item closes menu");

        // command: filtering hides non-matches; empty state
        await until(p, `!document.getElementById("command-input").hidden`, "command input revealed");
        await p.fill("#command-input", "new");
        await until(p, `!document.getElementById("cmd-create").hidden && document.getElementById("cmd-settings").hidden`, "command keyword filter");
        await p.fill("#command-input", "zzz");
        await until(p, `!document.getElementById("command-empty").hidden`, "command empty");
        await p.fill("#command-input", "");

        // combobox: a status rendered after enhancement stays where React put
        // it (the live region) and the popup shows a hidden copy; React then
        // updates it and inserts siblings before the input — no crash
        await p.click("#city-status");
        await p.click("#city-input");
        await p.keyboard.type("p");
        await until(p, `(() => { const s = document.querySelector("#city > [role=status]"), c = document.querySelector("#city [data-combobox-popup] > [data-combobox-status]");
          return s?.textContent === "Searching…" && !s.hidden && c?.textContent === "Searching…" && !c.hidden && c.getAttribute("aria-hidden") === "true" && !c.querySelector("[role=status]"); })()`, "status in place, copied");
        await p.$eval("#city-hint-toggle", (b: HTMLElement) => b.click()); // popup covers it; the point is the React update
        await until(p, `!!document.getElementById("city-hint") && !!document.getElementById("city-hint-end")`, "siblings inserted after enhancement");
        await p.$eval("#city-status", (b: HTMLElement) => b.click());
        await until(p, `document.querySelector("#city > [role=status]").hidden && document.querySelector("#city [data-combobox-status]").hidden`, "status hidden via prop");
        await p.$eval("#city-hint-toggle", (b: HTMLElement) => b.click()); // popup covers it; the point is the React update
        await until(p, `!document.getElementById("city-hint") && !document.getElementById("city-hint-end")`, "siblings removed after enhancement");
        await p.keyboard.press("Escape");
        await p.click("#city-input");
        await p.keyboard.press("ArrowDown");
        await p.keyboard.press("Enter");
        await until(p, `document.getElementById("city-state").textContent === document.getElementById("city-input").value && window.__log.some(e => e.startsWith("city:"))`, "combobox choice → controlled input + onOptionSelect");

        // breadcrumbs: module ready; disclosure opens
        await until(p, `document.querySelector("m-breadcrumb-overflow").hasAttribute("data-m-breadcrumb-ready")`, "breadcrumbs.js");
        await p.click("#crumbs-more summary");
        await until(p, `document.querySelector("#crumbs-more details").open`, "breadcrumb overflow");
        await p.keyboard.press("Escape");
        await until(p, `!document.querySelector("#crumbs-more details").open`, "breadcrumb Escape");

        // toast: useToast() preloads toast.js after mount (before any click),
        // then shows in the top layer
        // (chunk names are hashed: probe the module's effect instead — once
        // loaded, it stacks any m-toast that opens. toggle fires async, so
        // each poll reopens a probe toast and the next one reads it.)
        await until(p, `(() => {
          let t = document.querySelector("#toast-probe");
          if (!t) { t = Object.assign(document.createElement("m-toast"), { id: "toast-probe", popover: "manual" }); document.body.append(t); }
          if (t.style.getPropertyValue("--m-toast-offset")) { t.hidePopover(); t.remove(); return true; }
          if (t.matches(":popover-open")) t.hidePopover();
          t.showPopover();
          return false;
        })()`, "useToast preload");
        await p.click("#toast");
        await until(p, `[...document.querySelectorAll("m-toast")].some(t => t.matches(":popover-open") && t.textContent.includes("Saved"))`, "useToast() toast");

        const errors = await p.evaluate(() => (window as any).__errors as string[]);
        assert(!errors.length && !problems.length, `${name} enhanced: ${[...errors, ...problems].join(" | ")}`);
        await p.close();
        console.log(`react ${name} enhanced: tabs/menu/command/combobox/breadcrumbs/toast driven through their modules`);
      }

      // --- navigation shell: header.js and sidebar.js own state ------------
      for (const strict of [false, true]) {
        const name = `${engine.name()}${strict ? " strict" : ""}`;
        const p = await browser.newPage();
        const problems = watch(p);
        await p.goto(`http://localhost:${server.port}/shell${strict ? "?strict" : ""}`);
        const shellState = (s: string) => `document.getElementById("shell-state").textContent === "${s}"`;
        await until(p, `window.__hydrated && ${shellState("true:false")} && window.__log.includes("toggle:true:false")`, "sidebar state reported");
        await until(p, `document.querySelector("#shell-header > nav").hasAttribute("data-m-navigation-ready")`, "header enhanced");
        assert(await p.getAttribute("#shell-toggle", "aria-controls") === "shell-sidebar", `${name}: toggle not wired`);

        // desktop rail through the toggle; the module reports, React renders it
        await p.click("#shell-toggle");
        await until(p, `${shellState("false:false")} && document.getElementById("shell").hasAttribute("data-m-sidebar-rail")`, "rail");
        await p.click("#shell-toggle");
        await until(p, `${shellState("true:false")}`, "expanded again");

        // a navigation group rendered later joins the exclusive set
        await p.click("#add-group");
        await p.click("#group-two summary");
        await p.click("#group-one summary");
        await until(p, `!document.getElementById("group-two").open && document.getElementById("group-one").open`, "late group exclusive");
        await p.click("#add-group"); // outside click closes groups

        // mobile: the panel becomes a modal in place, named by dialogLabel;
        // useSidebar().open drives it
        const panel = `document.getElementById("shell-sidebar")`;
        const mainInert = `document.querySelector("#shell > [data-sidebar-main]").inert`;
        await p.click("#narrow");
        await until(p, `${shellState("false:true")} && ${panel}.parentElement.id === "shell" && ${panel}.getAttribute("popover") === "manual" && ${panel}.getAttribute("role") === "dialog" && ${panel}.getAttribute("aria-label") === "Shell navigation"`, "mobile mode");
        await p.click("#shell-open");
        await until(p, `${shellState("true:true")} && ${panel}.matches(":popover-open") && ${mainInert} && document.activeElement === ${panel}`, "opened through useSidebar");
        await p.keyboard.press("Escape");
        await until(p, `${shellState("false:true")} && !${mainInert}`, "Escape closed");
        const toggles = await logOf(p, "toggle:");
        assert(JSON.stringify(toggles) === JSON.stringify(["toggle:true:false", "toggle:false:false", "toggle:true:false", "toggle:false:true", "toggle:true:true", "toggle:false:true"]), `${name}: toggles ${toggles}`);

        // A layout client-rendered later still hears its first report.
        await p.click("#mount-second");
        await until(p, `document.getElementById("second")?.hasAttribute("data-m-sidebar-ready")`, "second layout enhanced");
        await p.waitForTimeout(100);
        assert(JSON.stringify(await logOf(p, "second:")) === JSON.stringify(["second:true:false"]), `${name}: second layout reports ${await logOf(p, "second:")}`);

        // Dropping the Sidebar while it is the open modal: nothing to
        // reconcile (it never moved), the background is released, and
        // restoring it re-enhances the layout.
        assert(!problems.length, `${name} shell before drop: ${problems.join(" | ")}`);
        await p.click("#shell-open");
        await until(p, `${panel}?.matches(":popover-open") && ${mainInert}`, "reopened before drop");
        await p.evaluate(() => (document.getElementById("drop-sidebar") as HTMLButtonElement).click());
        await until(p, `!${panel} && !${mainInert} && !document.getElementById("shell").hasAttribute("data-m-sidebar-ready")`, "sidebar dropped, background released");
        await p.click("#drop-sidebar");
        await until(p, `${panel} && document.getElementById("shell").hasAttribute("data-m-sidebar-ready") && ${panel}.getAttribute("popover") === "manual"`, "sidebar restored and re-enhanced");
        await p.click("#shell-open");
        await until(p, `${panel}.matches(":popover-open") && ${shellState("true:true")}`, "restored panel opens");
        await p.keyboard.press("Escape");
        await until(p, `${shellState("false:true")} && !${mainInert}`, "restored panel closes");
        await p.waitForTimeout(100);
        assert(!problems.length, `${name} drop/restore: ${problems.join(" | ")}`);
        const errors = await p.evaluate(() => (window as any).__errors as string[]);
        assert(!errors.length, `${name} shell: ${errors.join(" | ")}`);
        await p.close();
        console.log(`react ${name} shell: sidebar state/rail/mobile via sidebar.js, late nav group, drop and restore while open`);
      }

      // --- a fight the browser can't settle ends, loudly -------------------
      {
        const p = await browser.newPage();
        const errors: string[] = [];
        p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
        await p.goto(`http://localhost:${server.port}/fight`);
        await until(p, "window.__hydrated", "fight hydration");
        await p.waitForTimeout(1000);
        const reports = await p.evaluate(() => ((window as any).__log as string[]).length);
        await p.waitForTimeout(500);
        const later = await p.evaluate(() => ((window as any).__log as string[]).length);
        assert(later === reports, `${engine.name()}: exclusive fight still running (${reports} → ${later} reports)`);
        assert(reports < 100, `${engine.name()}: fight ran ${reports} reports before stopping`);
        const guard = errors.filter((e) => e.includes("keeps undoing"));
        assert(guard.length >= 1 && guard.length === errors.length, `${engine.name()}: fight errors ${errors.join(" | ")}`);
        await p.close();
        console.log(`react ${engine.name()} fight: stopped after ${reports} reports, ${guard.length} guard error(s)`);
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.stop(true);
}
