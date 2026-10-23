// tabs.js module contract (plain HTML, no framework): m-on-change on user
// selection only, silent select(), selectedIndex, and rescans that keep the
// selection when tabs/panels are added or removed — but not when panel
// content changes — and authored attributes restored when an element
// leaves or the tabs element is removed.
import { chromium, webkit } from 'playwright';
const assert = (v: unknown, message: string) => { if (!v) throw new Error(message); };
const html = `<!doctype html><link rel="stylesheet" href="/mica.css">
<m-tabs id="t">
  <nav aria-label="Sections"><button>One</button><button selected>Two</button><button>Three</button></nav>
  <section>one</section><section id="p2">two</section><section>three</section>
</m-tabs>
<script type="module" src="/tabs.js"></script>
<script>window.events = []; document.addEventListener('m-on-change', e => events.push(e.detail.index));</script>`;
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.route('http://localhost:8471/tabs-check', route => route.fulfill({ contentType: 'text/html', body: html }));
    await page.goto('http://localhost:8471/tabs-check');
    await page.waitForFunction(() => customElements.get('m-tabs'));
    const state = () => page.evaluate(() => {
      const t = document.getElementById('t') as any;
      return { index: t.selectedIndex, events: [...(window as any).events], hidden: [...t.querySelectorAll(':scope > section')].map((s: HTMLElement) => s.hidden) };
    });
    let s = await state();
    assert(s.index === 1 && JSON.stringify(s.hidden) === '[true,false,true]', `${engine.name()}: initial ${JSON.stringify(s)}`);

    await page.click('text=Three');
    await page.click('text=Three'); // no change → no event
    await page.keyboard.press('ArrowLeft');
    s = await state();
    assert(JSON.stringify(s.events) === '[2,1]' && s.index === 1, `${engine.name()}: user events ${JSON.stringify(s)}`);

    await page.evaluate(() => (document.getElementById('t') as any).select(0));
    s = await state();
    assert(s.index === 0 && s.events.length === 2, `${engine.name()}: select() not silent ${JSON.stringify(s)}`);

    // out-of-range select() is ignored (it used to deselect every tab)
    s = await page.evaluate(() => { (document.getElementById('t') as any).select(7); return null; }).then(state);
    assert(s.index === 0 && JSON.stringify(s.hidden) === '[false,true,true]', `${engine.name()}: select(7) changed state ${JSON.stringify(s)}`);

    // Panel content churn must not rescan (selection, ids, listeners
    // untouched) — not even with a section no tab pairs with. A rescan
    // re-runs setup, which rewrites the nav's role; plant a sentinel.
    const rescanned = await page.evaluate(async () => {
      const t = document.getElementById('t')!;
      const nav = t.querySelector('nav')!;
      const orphan = t.appendChild(Object.assign(document.createElement('section'), { textContent: 'orphan' }));
      await new Promise(r => setTimeout(r, 50));
      nav.setAttribute('role', 'sentinel');
      document.getElementById('p2')!.append(Object.assign(document.createElement('p'), { textContent: 'more' }));
      document.getElementById('p2')!.firstChild!.textContent = 'two, edited';
      await new Promise(r => setTimeout(r, 50));
      const role = nav.getAttribute('role');
      nav.setAttribute('role', 'tablist');
      orphan.remove();
      await new Promise(r => setTimeout(r, 50));
      return role !== 'sentinel';
    });
    assert(!rescanned, `${engine.name()}: panel content change triggered a rescan`);
    // add a tab + panel after the selected one, then remove the first tab+panel
    await page.evaluate(() => {
      const t = document.getElementById('t')!;
      t.querySelector('nav')!.append(Object.assign(document.createElement('button'), { textContent: 'Four' }));
      t.append(Object.assign(document.createElement('section'), { textContent: 'four' }));
    });
    await page.waitForFunction(() => document.querySelector('#t nav button:last-child')!.getAttribute('role') === 'tab');
    s = await state();
    assert(s.index === 0 && JSON.stringify(s.hidden) === '[false,true,true,true]', `${engine.name()}: add kept selection ${JSON.stringify(s)}`);
    await page.click('text=Four');
    s = await state();
    assert(s.index === 3 && s.events.at(-1) === 3 && JSON.stringify(s.hidden) === '[true,true,true,false]', `${engine.name()}: new tab works ${JSON.stringify(s)}`);
    await page.evaluate(() => {
      const t = document.getElementById('t')!;
      t.querySelector('nav button')!.remove();
      t.querySelector(':scope > section')!.remove();
    });
    await page.waitForTimeout(50);
    s = await state();
    assert(s.index === 2 && JSON.stringify(s.hidden) === '[true,true,false]', `${engine.name()}: removal kept selection ${JSON.stringify(s)}`);
    await page.keyboard.press('Home');
    s = await state();
    assert(s.index === 0 && s.events.at(-1) === 0, `${engine.name()}: keys after rescan ${JSON.stringify(s)}`);
    // Restore: every attribute the module wrote goes back as authored when
    // its element leaves the tabs, or when the tabs element is removed; a
    // reconnect still keeps the live selection.
    const restored = await page.evaluate(async () => {
      const tick = () => new Promise(r => setTimeout(r, 50));
      const attrs = (el: Element) => ['hidden', 'role', 'aria-labelledby', 'tabindex', 'id', 'aria-selected'].map(a => `${a}=${el.getAttribute(a)}`).join(' ');
      const t = document.createElement('m-tabs');
      t.innerHTML = '<nav aria-label="Restore"><button>A</button><button id="tb">B</button><button>C</button></nav>'
        + '<section id="ra" tabindex="-1">a</section><section id="rb">b</section><section id="rc" hidden>c</section>';
      document.body.append(t);
      await tick();
      const moved = document.getElementById('rb')!;
      const wasHidden = moved.hidden;
      document.body.append(moved);
      await tick();
      const out: Record<string, unknown> = { wasHidden, moved: attrs(moved), movedVisible: moved.getClientRects().length > 0 };
      (t as any).select(1); // now pairs with panel c
      await tick();
      t.remove();
      await tick();
      out.reconnectFrom = 1;
      document.body.append(t);
      await tick();
      out.reconnected = (t as any).selectedIndex;
      t.remove();
      await tick();
      const [a, b, c] = [...t.querySelectorAll('button')];
      out.nav = t.querySelector('nav')!.getAttribute('role');
      out.tabs = [a, b, c].map(attrs);
      out.panels = ['ra', 'rc'].map(id => attrs(t.querySelector('#' + id)!));
      moved.remove();
      return out;
    });
    const expect = {
      wasHidden: true,
      moved: 'hidden=null role=null aria-labelledby=null tabindex=null id=rb aria-selected=null',
      movedVisible: true,
      reconnectFrom: 1,
      reconnected: 1,
      nav: null,
      tabs: ['hidden=null role=null aria-labelledby=null tabindex=null id=null aria-selected=null',
        'hidden=null role=null aria-labelledby=null tabindex=null id=tb aria-selected=null',
        'hidden=null role=null aria-labelledby=null tabindex=null id=null aria-selected=null'],
      panels: ['hidden=null role=null aria-labelledby=null tabindex=-1 id=ra aria-selected=null',
        'hidden= role=null aria-labelledby=null tabindex=null id=rc aria-selected=null'],
    };
    assert(JSON.stringify(restored) === JSON.stringify(expect), `${engine.name()}: restore\n  got  ${JSON.stringify(restored)}\n  want ${JSON.stringify(expect)}`);
    // Hydration gate: a host marked data-m-pending is left alone until the
    // attribute is removed, then enhanced.
    const gate = await page.evaluate(async () => {
      const t = document.createElement('m-tabs');
      t.setAttribute('data-m-pending', '');
      t.innerHTML = '<nav aria-label="Gated"><button>A</button><button>B</button></nav><section>a</section><section>b</section>';
      document.body.append(t);
      await new Promise(r => setTimeout(r, 50));
      const before = t.querySelector('nav')!.getAttribute('role');
      t.removeAttribute('data-m-pending');
      await new Promise(r => setTimeout(r, 0));
      const after = t.querySelector('nav')!.getAttribute('role');
      const index = (t as any).selectedIndex;
      t.remove();
      return { before, after, index };
    });
    assert(gate.before === null && gate.after === 'tablist' && gate.index === 0, `${engine.name()}: gate ${JSON.stringify(gate)}`);
    assert(!errors.length, `${engine.name()}: ${errors}`);
    console.log(`${engine.name()}: m-on-change on user change only, silent select(), rescan keeps selection, authored attributes restored, hydration gate: PASS`);
  } finally {
    await browser.close();
  }
}
