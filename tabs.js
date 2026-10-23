/* mica/tabs.js — <m-tabs>: accessible tabs. JS-enhanced module.
 *
 * Enhances working light-DOM markup; never renders it. Without this
 * module, the nav buttons are inert and every panel is visible in
 * order — complete, readable content. With it: real tablist semantics,
 * roving tabindex, arrow-key navigation, automatic activation, and
 * selected-tab reveal with position-aware overflow markers.
 *
 *   <m-tabs>
 *     <nav>
 *       <button>Account</button>
 *       <button selected>Password</button>   <!-- optional initial -->
 *     </nav>
 *     <section>…account panel…</section>
 *     <section>…password panel…</section>
 *   </m-tabs>
 *
 * Buttons pair with panels positionally, or explicitly via
 * aria-controls="panel-id".
 *
 * Tabs and panels may be added or removed later (frameworks, htmx); the
 * element rescans and keeps the current selection. Every attribute it
 * writes is put back as authored when its element leaves the tabs, or
 * when the tabs element is removed, so a reused panel isn't left hidden. A user's selection
 * fires a bubbling `m-on-change` event ({ detail: { index } }); select()
 * and `selectedIndex` read and set it from script (select() is silent,
 * like setting a native value).
 */

let uid = 0;

class MTabs extends HTMLElement {
  #tabs = [];
  #panels = [];
  #nav = null;
  #overflowing = false;
  #resizeObserver = null;
  #structureObserver = null;
  #revealFrame = null;
  // Authored values of every attribute this module has written, per element.
  #authored = new Map();
  // The live selection across a disconnect, when attributes are restored.
  #resume = -1;
  #onScroll = () => this.#syncOverflow();
  #cancelReveal = () => {
    if (this.#revealFrame !== null) cancelAnimationFrame(this.#revealFrame);
    this.#revealFrame = null;
  };
  #onClick = (event) => {
    const tab = event.target instanceof Element ? event.target.closest("button") : null;
    const index = this.#tabs.indexOf(tab);
    if (index === -1) return;
    this.#choose(index);
    this.#reveal(index);
  };
  #onKeyDown = (event) => {
    const n = this.#tabs.length;
    const current = this.#tabs.findIndex(
      (tab) => tab.getAttribute("aria-selected") === "true",
    );
    let next = null;
    if (event.key === "ArrowRight") next = (current + 1) % n;
    else if (event.key === "ArrowLeft") next = (current - 1 + n) % n;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    if (next === null) return;
    event.preventDefault();
    this.#choose(next); // automatic activation, radix-style
    this.#tabs[next].focus({ preventScroll: true });
    this.#reveal(next);
  };

  static observedAttributes = ["data-m-pending"];
  attributeChangedCallback(name, old, value) {
    if (value === null && this.isConnected) this.connectedCallback();
  }

  connectedCallback() {
    // A framework sets data-m-pending while it hydrates this markup;
    // enhancement waits until the attribute is removed.
    if (this.#structureObserver || this.hasAttribute("data-m-pending")) return;
    this.#setup();
    this.#resume = -1;
    this.#structureObserver = new MutationObserver(() => this.#rescan());
    this.#structureObserver.observe(this, { childList: true, subtree: true });
  }

  /** Re-run setup when the set of tabs or panels changed (not their content). */
  #rescan() {
    const { nav, tabs, panels } = this.#scan();
    const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    if (nav === this.#nav && same(tabs, this.#tabs) && same(panels, this.#panels)) return;
    this.#teardown();
    const kept = new Set([nav, ...tabs, ...panels]);
    this.#restore((el) => !kept.has(el));
    this.#setup(false);
  }

  /** Write an attribute (null removes it), remembering the authored value. */
  #write(el, name, value) {
    let saved = this.#authored.get(el);
    if (!saved) this.#authored.set(el, (saved = new Map()));
    if (!saved.has(name)) saved.set(name, el.getAttribute(name));
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  }

  /** Put authored attributes back on the elements that match. */
  #restore(which = () => true) {
    for (const [el, saved] of this.#authored) {
      if (!which(el)) continue;
      for (const [name, value] of saved) {
        if (value === null) el.removeAttribute(name);
        else el.setAttribute(name, value);
      }
      this.#authored.delete(el);
    }
  }

  /** The nav, its tabs, and each tab's panel (by aria-controls, else position). */
  #scan() {
    const nav = this.querySelector(":scope > nav");
    const tabs = nav ? [...nav.querySelectorAll("button")] : [];
    const sections = [...this.querySelectorAll(":scope > section")];
    const panels = tabs.map((b, i) => {
      const id = b.getAttribute("aria-controls");
      return id ? this.querySelector(`#${CSS.escape(id)}`) : sections[i];
    });
    return { nav, tabs, panels };
  }

  #setup(initial = true) {
    const { nav, tabs, panels } = this.#scan();
    if (!nav) return;
    this.#nav = nav;
    this.#tabs = tabs;
    this.#panels = panels;

    this.#write(nav, "role", "tablist");
    this.#tabs.forEach((tab, i) => {
      this.#write(tab, "role", "tab");
      if (!tab.id) this.#write(tab, "id", `m-tab-${++uid}`);
      const panel = this.#panels[i];
      if (panel) {
        this.#write(panel, "role", "tabpanel");
        this.#write(panel, "aria-labelledby", tab.id);
        this.#write(panel, "tabindex", "0");
      }
    });

    nav.addEventListener("click", this.#onClick);
    nav.addEventListener("keydown", this.#onKeyDown);
    nav.addEventListener("pointerdown", this.#cancelReveal, { passive: true });
    nav.addEventListener("wheel", this.#cancelReveal, { passive: true });

    // A rescan keeps the live selection (aria-selected) over the authored
    // initial one (selected).
    // A reconnect keeps the selection it had when removed.
    const found = this.#tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    const live = found !== -1 ? found : this.#resume < this.#tabs.length ? this.#resume : -1;
    const authored = live !== -1 ? live : this.#tabs.findIndex((t) => t.hasAttribute("selected"));
    const selected = authored === -1 ? 0 : authored;
    this.#apply(selected);

    nav.addEventListener("scroll", this.#onScroll, { passive: true });
    this.#resizeObserver = new ResizeObserver(() => this.#measureOverflow());
    this.#resizeObserver.observe(nav);
    this.#tabs.forEach((tab) => this.#resizeObserver.observe(tab));
    this.#measureOverflow();
    // An initial selection past the rail's edge would load hidden. A rescan
    // keeps the rail where the user left it.
    if (initial) this.#reveal(selected);
  }

  disconnectedCallback() {
    this.#structureObserver?.disconnect();
    this.#structureObserver = null;
    this.#resume = this.#tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    this.#teardown();
    this.#restore();
  }

  #teardown() {
    this.#nav?.removeEventListener("click", this.#onClick);
    this.#nav?.removeEventListener("keydown", this.#onKeyDown);
    this.#nav?.removeEventListener("pointerdown", this.#cancelReveal);
    this.#nav?.removeEventListener("wheel", this.#cancelReveal);
    this.#nav?.removeEventListener("scroll", this.#onScroll);
    this.#resizeObserver?.disconnect();
    this.#cancelReveal();
    for (const property of [
      "--m-tabs-overflow-start-gutter",
      "--m-tabs-overflow-end-gutter",
      "--m-tabs-overflow-start",
      "--m-tabs-overflow-end",
    ]) this.#nav?.style.removeProperty(property);
    this.#nav = null;
    this.#tabs = [];
    this.#panels = [];
    this.#resizeObserver = null;
  }

  #measureOverflow() {
    const nav = this.#nav;
    if (!nav) return;
    const style = getComputedStyle(nav);
    const gap = Number.parseFloat(style.columnGap) || 0;
    const padding = (Number.parseFloat(style.paddingInlineStart) || 0) +
      (Number.parseFloat(style.paddingInlineEnd) || 0);
    const tabsWidth = this.#tabs.reduce(
      (width, tab) => width + tab.getBoundingClientRect().width,
      padding + gap * Math.max(0, this.#tabs.length - 1),
    );
    this.#overflowing = tabsWidth > nav.clientWidth + 1;
    this.#syncOverflow();
  }

  #syncOverflow() {
    const nav = this.#nav;
    if (!nav) return;
    const offset = Math.abs(nav.scrollLeft);
    const max = nav.scrollWidth - nav.clientWidth;
    const start = this.#overflowing && offset > 1;
    const end = this.#overflowing && offset < max - 1;
    nav.style.setProperty("--m-tabs-overflow-start", String(start ? 1 : 0));
    nav.style.setProperty("--m-tabs-overflow-end", String(end ? 1 : 0));
    nav.style.setProperty(
      "--m-tabs-overflow-start-gutter",
      start ? "var(--space-md)" : "0px",
    );
    nav.style.setProperty(
      "--m-tabs-overflow-end-gutter",
      end ? "var(--space-md)" : "0px",
    );
  }

  #reveal(index) {
    const nav = this.#nav;
    if (!nav || !this.#tabs[index]) return;
    this.#cancelReveal();
    const durations = getComputedStyle(nav, "::before").transitionDuration.split(",");
    const duration = durations.reduce((longest, value) => {
      const time = Number.parseFloat(value) * (value.trim().endsWith("ms") ? 1 : 1000);
      return Math.max(longest, time);
    }, 0);
    // Follow the moving gutters through their transition, plus two frames
    // for the scroll event that activates the newly exposed marker.
    const settleAt = performance.now() + duration + 34;
    let firstFrame = true;
    const reveal = (now) => {
      const nav = this.#nav;
      const tab = this.#tabs[index];
      if (!nav || !tab) return;
      const navRect = nav.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const beforeStyle = getComputedStyle(nav, "::before");
      const afterStyle = getComputedStyle(nav, "::after");
      const before = Math.max(0,
        (Number.parseFloat(beforeStyle.inlineSize) || 0) +
        (Number.parseFloat(beforeStyle.marginInlineEnd) || 0));
      const after = Math.max(0,
        (Number.parseFloat(afterStyle.inlineSize) || 0) +
        (Number.parseFloat(afterStyle.marginInlineStart) || 0));
      const rtl = getComputedStyle(nav).direction === "rtl";
      const left = navRect.left + (rtl ? after : before);
      const right = navRect.right - (rtl ? before : after);
      // Edge tabs scroll all the way: the rail's padding and gap sit
      // beyond them, and stopping at the gutter would keep a marker
      // pointing at nothing.
      if (index === 0) nav.scrollLeft = 0;
      else if (index === this.#tabs.length - 1) {
        nav.scrollLeft = (rtl ? -1 : 1) * nav.scrollWidth;
      } else if (tabRect.left < left) nav.scrollBy({ left: tabRect.left - left });
      else if (tabRect.right > right) nav.scrollBy({ left: tabRect.right - right });
      if (firstFrame) {
        this.#syncOverflow();
        firstFrame = false;
      }
      if (now < settleAt) this.#revealFrame = requestAnimationFrame(reveal);
      else this.#revealFrame = null;
    };
    this.#revealFrame = requestAnimationFrame(reveal);
  }

  /** Index of the selected tab, or -1 before enhancement. */
  get selectedIndex() {
    this.#sync();
    return this.#tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  }

  /** Select a tab by index, silently (like setting a native value). Out of range is ignored. */
  select(index) {
    this.#sync();
    if (Number.isInteger(index) && index >= 0 && index < this.#tabs.length) this.#apply(index);
  }

  // Script may add a tab and select it in one task, before the structure
  // observer runs; read the live markup first. A cheap identity check.
  #sync() {
    if (this.#structureObserver) this.#rescan();
  }

  /** A user's choice: select, and announce it if it changed. */
  #choose(index) {
    const previous = this.selectedIndex;
    this.#apply(index);
    if (index !== previous) {
      this.dispatchEvent(new CustomEvent("m-on-change", { bubbles: true, detail: { index } }));
    }
  }

  #apply(index) {
    this.#tabs.forEach((tab, i) => {
      const on = i === index;
      this.#write(tab, "aria-selected", String(on));
      this.#write(tab, "tabindex", on ? "0" : "-1");
      const panel = this.#panels[i];
      if (panel) this.#write(panel, "hidden", on ? null : "");
    });
  }
}

if (!customElements.get("m-tabs")) customElements.define("m-tabs", MTabs);
