// Link clicks that dismiss (sidebar.js mobile panel, header.js menu,
// breadcrumbs.js ancestor menu): any plain link click closes, whether or
// not something prevents it — a client-side router prevents the click and
// navigates (React's root, a router at the document or window). A modified
// click keeps browser behavior and leaves the panel open. Real input
// throughout: script-dispatched clicks run no microtasks between listeners,
// which hid the old timing bug. Needs tools/serve.ts on :8471.
import { chromium, webkit, type Page } from 'playwright';

const origin = 'http://localhost:8471';
const assert = (value: unknown, message: string) => { if (!value) throw new Error(message); };
const page = (head: string, body: string) => `<!doctype html><html lang="en"><head><title>Link dismiss check</title>
<meta name="viewport" content="width=device-width"><link rel="stylesheet" href="${origin}/mica.css">${head}</head><body>${body}</body></html>`;

type Fixture = { name: string; width: number; html: string; ready: string; open(p: Page): Promise<void>; link: string; isOpen(p: Page): Promise<boolean> };
const fixtures: Fixture[] = [
  {
    name: 'sidebar.js',
    width: 390,
    html: page(`<script type="module" src="${origin}/sidebar.js"></script>`, `<m-sidebar-layout><m-sidebar id="s">
<button type="button" data-sidebar-close aria-label="Close">×</button><nav aria-label="Nav"><a data-sidebar-item href="#a">A</a></nav></m-sidebar>
<div data-sidebar-main><button type="button" data-sidebar-toggle aria-controls="s" aria-label="Navigation" id="opener">Nav</button><main>Main</main></div>
<dialog data-sidebar-dialog aria-label="Navigation"></dialog></m-sidebar-layout>`),
    ready: 'm-sidebar-layout[data-m-sidebar-mobile]',
    open: p => p.click('#opener'),
    link: 'dialog a[href="#a"]',
    isOpen: p => p.evaluate(() => (document.querySelector('dialog') as HTMLDialogElement).open),
  },
  {
    name: 'header.js',
    width: 375,
    html: page(`<script type="module" src="${origin}/header.js"></script>`, `<header><m-header><a data-brand href="#a">mica</a>
<nav id="primary" aria-label="Primary"><a href="#a">Overview</a><a href="#a">Projects</a></nav>
<button type="button" data-menu popovertarget="primary" id="opener">Menu</button></m-header></header><main>Main</main>`),
    ready: 'm-header[data-m-header-collapsed]',
    open: async p => { await p.click('#opener'); await p.waitForFunction(() => document.querySelector('#primary')!.matches(':popover-open')); },
    link: '#primary a',
    isOpen: p => p.evaluate(() => document.querySelector('#primary')!.matches(':popover-open')),
  },
  // WebKit doesn't focus a clicked link; focus leaving the disclosure closes
  // it by the separate focus-out rule. tabindex keeps focus inside, so only
  // the link rule decides.
  {
    name: 'breadcrumbs.js',
    width: 900,
    html: page(`<script type="module" src="${origin}/breadcrumbs.js"></script>`, `<nav data-breadcrumbs aria-label="Breadcrumb"><ol role="list"><li>
<m-breadcrumb-overflow><details><summary aria-label="Show ancestor pages" id="opener">…</summary>
<ol data-breadcrumb-menu role="list"><li><a href="#a" tabindex="0">Workspace</a></li></ol></details></m-breadcrumb-overflow></li>
<li><span aria-current="page">Here</span></li></ol></nav>`),
    ready: '[data-m-breadcrumb-ready]',
    open: p => p.click('#opener'),
    link: '[data-breadcrumb-menu] a',
    isOpen: p => p.evaluate(() => document.querySelector('details')!.open),
  },
];

// Where a listener goes, and what it does to the click. All dismiss.
const cases = [
  { name: 'unprevented', on: null, act: null },
  { name: 'prevented at the link', on: 'link', act: 'preventDefault' },
  { name: 'prevented at the document (React root, router)', on: 'document', act: 'preventDefault' },
  { name: 'prevented at the window', on: 'window', act: 'preventDefault' },
  { name: 'stopped at the document', on: 'document', act: 'stopPropagation' },
] as const;

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const fixture of fixtures) {
      const p = await browser.newPage({ viewport: { width: fixture.width, height: 800 } });
      const errors: string[] = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.route('**/link-dismiss-fixture', route => route.fulfill({ contentType: 'text/html', body: fixture.html }));
      await p.goto(`${origin}/link-dismiss-fixture`);
      await p.locator(fixture.ready).waitFor({ state: 'attached' });
      for (const c of cases) {
        await p.evaluate(({ on, act, link }) => {
          (window as any).__listener?.abort();
          const controller = new AbortController();
          (window as any).__listener = controller;
          if (!on || !act) return;
          const target = on === 'window' ? window : on === 'document' ? document : document.querySelector(link)!;
          target.addEventListener('click', e => { if ((e.target as Element).closest('a[href]')) e[act](); }, { signal: controller.signal });
        }, { on: c.on, act: c.act, link: fixture.link });
        await fixture.open(p);
        assert(await fixture.isOpen(p), `${fixture.name}: didn't open before "${c.name}"`);
        await p.click(fixture.link);
        await p.waitForTimeout(60);
        const open = await fixture.isOpen(p);
        assert(!open, `${fixture.name}: ${c.name} kept it open`);
        if (open) await p.keyboard.press('Escape');
        await p.waitForTimeout(30);
        assert(!(await fixture.isOpen(p)), `${fixture.name}: Escape didn't close after "${c.name}"`);
      }
      // A script click, prevented, dismisses within the dispatch.
      await p.evaluate(() => (window as any).__listener?.abort());
      await fixture.open(p);
      const openAfterScript = await p.evaluate(({ link, name }) => {
        const a = document.querySelector(link) as HTMLElement;
        a.addEventListener('click', e => e.preventDefault(), { once: true });
        a.click();
        if (name === 'sidebar.js') return (document.querySelector('dialog') as HTMLDialogElement).open;
        if (name === 'header.js') return document.querySelector('#primary')!.matches(':popover-open');
        return document.querySelector('details')!.open;
      }, { link: fixture.link, name: fixture.name });
      assert(!openAfterScript, `${fixture.name}: a prevented script click didn't dismiss within the dispatch`);
      // A modified click keeps browser behavior (a new tab): the panel stays.
      await fixture.open(p);
      await p.evaluate(link => document.querySelector(link)!.addEventListener('click', e => e.preventDefault(), { once: true }), fixture.link);
      await p.click(fixture.link, { modifiers: ['Shift'] });
      await p.waitForTimeout(60);
      assert(await fixture.isOpen(p), `${fixture.name}: a modified click dismissed it`);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(30);
      assert(!errors.length, `${fixture.name}: ${errors.join(' | ')}`);
      await p.close();
      // Touch: a tap is a click too.
      if (engine === webkit) {
        const t = await browser.newPage({ viewport: { width: fixture.width, height: 800 }, hasTouch: true });
        await t.route('**/link-dismiss-fixture', route => route.fulfill({ contentType: 'text/html', body: fixture.html }));
        await t.goto(`${origin}/link-dismiss-fixture`);
        await t.locator(fixture.ready).waitFor({ state: 'attached' });
        await t.evaluate(() => document.addEventListener('click', e => { if ((e.target as Element).closest('a[href]')) e.preventDefault(); }));
        await fixture.open(t);
        await t.tap(fixture.link);
        await t.waitForTimeout(60);
        assert(!(await fixture.isOpen(t)), `${fixture.name}: a router-prevented tap kept it open`);
        await t.close();
      }
      console.log(`${engine.name()} ${fixture.name}: ${cases.length} link cases, script click, modified click${engine === webkit ? ', tap' : ''} passed`);
    }
  } finally {
    await browser.close();
  }
}
