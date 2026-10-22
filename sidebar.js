/* Optional sidebar shell enhancement. The panel, dialog, controls, and all
 * icons are authored HTML. Only the same panel is moved into the native
 * dialog on narrow containers; no UI or navigation is generated.
 *
 * Toggles and close buttons are found when clicked, so ones rendered or
 * replaced after enhancement (a remounted page header) work too. Every
 * change of expanded state or mode fires a bubbling `m-on-toggle` event
 * with { expanded, mobile }, including once when the initial state
 * resolves. */
// A framework sets data-m-pending while it hydrates this markup; enhancement
// waits until the attribute is removed, so it never edits unhydrated DOM.
class MSidebarLayout extends HTMLElement {
  #cleanup;
  #actions;
  #refresh;
  static observedAttributes = ['collapse', 'data-m-pending'];
  attributeChangedCallback(name, old, value) {
    if (name === 'data-m-pending') { if (value === null && this.isConnected) this.connectedCallback(); return; }
    this.#refresh?.();
  }
  open() { this.#actions?.open(); }
  close() { this.#actions?.close(); }
  toggle() { this.#actions?.toggle(); }

  connectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected || this.#cleanup || this.hasAttribute('data-m-pending')) return;
      const sidebar = this.querySelector(':scope > m-sidebar');
      const main = this.querySelector(':scope > [data-sidebar-main]');
      const dialog = this.querySelector(':scope > dialog[data-sidebar-dialog]');
      if (!sidebar?.id || !main || !dialog || !('showModal' in dialog) || dialog.open || dialog.children.length) return;
      const isTrigger = b => b instanceof HTMLButtonElement && b.matches('button[data-sidebar-toggle]') && main.contains(b) && b.getAttribute('aria-controls') === sidebar.id;
      const triggers = () => [...main.querySelectorAll('button[data-sidebar-toggle]')].filter(isTrigger);
      if (!triggers().length || !sidebar.querySelector('button[data-sidebar-close]')) return;
      const originalToggleHints = new Map();
      let blocked = false;
      let warned = new Set();
      const originalExpanded = new Map(); // per trigger, recorded before its first write
      const controller = new AbortController();
      const { signal } = controller;
      let mobile = false;
      const cookieName = `mica-sidebar-${encodeURIComponent(sidebar.id)}`;
      const persists = () => this.getAttribute('persist') !== 'false';
      let rail = false;
      if (persists()) {
        try { rail = document.cookie.split(';').some(part => part.trim() === `${cookieName}=collapsed`); }
        catch { /* Storage restrictions must not prevent enhancement. */ }
      }
      const saveRail = () => {
        if (!persists()) return;
        try {
          document.cookie = `${cookieName}=${rail ? 'collapsed' : 'expanded'}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
        } catch { /* The sidebar still works when cookies are unavailable. */ }
      };
      let canRail = false;
      let opener = triggers()[0];
      const focusOpener = () => (opener?.isConnected && isTrigger(opener) ? opener : triggers()[0])?.focus();
      let reported;
      const focusable = 'a[href],button:not(:disabled),summary';
      const closePopovers = () => sidebar.querySelectorAll('[popover]:popover-open').forEach(p => p.hidePopover());
      const update = () => {
        this.toggleAttribute('data-m-sidebar-mobile', mobile);
        this.toggleAttribute('data-m-sidebar-rail', rail && canRail && !mobile);
        this.toggleAttribute('data-m-sidebar-can-rail', canRail && !mobile);
        this.toggleAttribute('data-m-sidebar-collapse-blocked', blocked && !mobile);
        const expanded = mobile ? dialog.open : !(rail && canRail);
        triggers().forEach(button => {
          if (!originalExpanded.has(button)) originalExpanded.set(button, button.getAttribute('aria-expanded'));
          button.setAttribute('aria-expanded', String(expanded));
          if (blocked && !mobile) {
            if (!originalToggleHints.has(button)) originalToggleHints.set(button, ['aria-disabled', 'title'].map(name => [name, button.getAttribute(name)]));
            button.setAttribute('aria-disabled', 'true');
            button.title = 'Sidebar collapse is unavailable: each item needs a named icon or avatar.';
          } else if (originalToggleHints.has(button)) {
            for (const [name, value] of originalToggleHints.get(button)) {
              if (value === null) button.removeAttribute(name);
              else button.setAttribute(name, value);
            }
            originalToggleHints.delete(button);
          }
        });
        if (reported?.expanded !== expanded || reported?.mobile !== mobile) {
          reported = { expanded, mobile };
          this.dispatchEvent(new CustomEvent('m-on-toggle', { bubbles: true, detail: { expanded, mobile } }));
        }
      };
      const setRail = value => {
        closePopovers();
        const active = document.activeElement;
        const previous = rail;
        rail = value && canRail;
        if (canRail && rail !== previous) saveRail();
        update();
        if (sidebar.contains(active) && active instanceof HTMLElement && !active.getClientRects().length) triggers()[0]?.focus();
      };
      const open = () => {
        if (mobile) {
          if (!dialog.open) {
            // Start at the named dialog, not the first navigation action.
            // Preserve an explicitly authored autofocus target.
            const focusContainer = !dialog.hasAttribute('autofocus') && !sidebar.querySelector('[autofocus]');
            if (focusContainer) dialog.setAttribute('autofocus', '');
            try {
              dialog.showModal();
              // Some engines still choose a descendant during showModal().
              if (focusContainer) dialog.focus({ preventScroll: true });
            }
            finally { if (focusContainer) dialog.removeAttribute('autofocus'); }
          }
          update();
        } else setRail(false);
      };
      const close = () => {
        if (mobile) {
          closePopovers();
          if (dialog.open) dialog.close();
          update();
        } else setRail(true);
      };
      const toggle = () => blocked && !mobile ? undefined : mobile ? (dialog.open ? close() : open()) : setRail(!rail);
      const measure = () => {
        const active = document.activeElement;
        const requested = this.getAttribute('collapse') === 'icon';
        const items = [...sidebar.querySelectorAll('[data-sidebar-item]')].filter(e => !e.closest('[data-sidebar-subnav], [popover]'));
        const invalid = requested ? items.filter(item => {
          const visual = [...item.querySelectorAll('[data-sidebar-icon], m-avatar')].some(el =>
            !el.closest('[data-sidebar-label], [data-sidebar-badge], [data-sidebar-subnav], h2'));
          const named = item.getAttribute('aria-label')?.trim() ||
            item.getAttribute('aria-labelledby')?.trim().split(/\s+/).some(id => document.getElementById(id)?.textContent?.trim());
          return !visual || !named;
        }) : [];
        canRail = requested && items.length > 0 && invalid.length === 0;
        blocked = requested && !canRail;
        if (blocked) rail = false;
        for (const item of invalid) {
          if (!warned.has(item)) console.warn('[mica sidebar] Icon collapse unavailable. Give this item a [data-sidebar-icon] or m-avatar outside its hidden label, and a nonempty aria-label or aria-labelledby referencing label text. Keeping the sidebar expanded.', item);
        }
        if (blocked && !items.length && !warned.has(sidebar)) console.warn('[mica sidebar] Icon collapse unavailable: no [data-sidebar-item] elements found. Keeping the sidebar expanded.', sidebar);
        warned = new Set(invalid.length ? invalid : blocked ? [sidebar] : []);
        const nextMobile = this.getBoundingClientRect().width < 44 * parseFloat(getComputedStyle(document.documentElement).fontSize);
        if (nextMobile !== mobile || sidebar.parentElement !== (nextMobile ? dialog : this)) {
          const hadSidebarFocus = sidebar.contains(active);
          closePopovers();
          if (dialog.open) dialog.close();
          mobile = nextMobile;
          if (mobile) dialog.append(sidebar);
          else this.insertBefore(sidebar, main);
          update();
          if (hadSidebarFocus && active instanceof HTMLElement) {
            if (mobile) focusOpener();
            else {
              // Preserve a focused nested link when returning to desktop.
              if (active.closest('[data-sidebar-subnav]')) rail = false;
              update();
              if (active.matches('[data-sidebar-close]')) sidebar.querySelector(focusable)?.focus();
              else active.focus();
            }
          } else if (!mobile && isTrigger(active) && !canRail) sidebar.querySelector(focusable)?.focus();
        } else update();
      };
      main.addEventListener('click', event => {
        const button = event.target.closest?.('button[data-sidebar-toggle]');
        if (isTrigger(button)) { opener = button; toggle(); }
      }, { signal });
      sidebar.addEventListener('click', event => {
        if (event.target.closest?.('button[data-sidebar-close]')) close();
      }, { signal });
      // Toggles rendered after enhancement get the current aria state.
      let pending = false;
      const triggerObserver = new MutationObserver(() => {
        if (pending) return;
        pending = true;
        queueMicrotask(() => { pending = false; if (!signal.aborted && triggers().some(b => !originalExpanded.has(b))) update(); });
      });
      triggerObserver.observe(main, { childList: true, subtree: true });
      dialog.addEventListener('close', () => {
        update();
        // WebKit can leave focus on body after closing a modal that contained
        // a popover. Preserve router-assigned focus elsewhere in the page.
        if (mobile && (document.activeElement === document.body || dialog.contains(document.activeElement))) focusOpener();
      }, { signal });
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
      }, { signal });
      sidebar.addEventListener('click', event => {
        const summary = event.target.closest('summary');
        if (summary && rail && !mobile) {
          event.preventDefault();
          setRail(false);
          summary.parentElement.open = true;
        }
        const link = event.target.closest('a[href]');
        // Any plain link click closes, prevented or not: a client-side router
        // prevents the click and navigates. A modified click opens elsewhere.
        if (link && mobile && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) close();
      }, { signal });
      const observer = new ResizeObserver(measure);
      observer.observe(this);
      const anatomyObserver = new MutationObserver(measure);
      anatomyObserver.observe(sidebar, { subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: ['data-sidebar-item', 'data-sidebar-icon', 'data-sidebar-label', 'data-sidebar-badge', 'aria-label', 'aria-labelledby', 'id'] });
      window.addEventListener('resize', measure, { signal, passive: true });
      this.#actions = { open, close, toggle };
      this.#refresh = measure;
      this.#cleanup = () => {
        controller.abort();
        observer.disconnect();
        anatomyObserver.disconnect();
        triggerObserver.disconnect();
        closePopovers();
        if (dialog.open) dialog.close();
        this.insertBefore(sidebar, main);
        for (const name of ['ready', 'mobile', 'rail', 'can-rail', 'collapse-blocked']) this.removeAttribute(`data-m-sidebar-${name}`);
        for (const [button, attributes] of originalToggleHints) {
          for (const [name, value] of attributes) {
            if (value === null) button.removeAttribute(name); else button.setAttribute(name, value);
          }
        }
        for (const [b, value] of originalExpanded) value === null ? b.removeAttribute('aria-expanded') : b.setAttribute('aria-expanded', value);
      };
      this.setAttribute('data-m-sidebar-ready', '');
      measure();
    });
  }

  disconnectedCallback() {
    this.#cleanup?.();
    this.#cleanup = this.#actions = this.#refresh = undefined;
  }
}

if (!customElements.get('m-sidebar-layout')) customElements.define('m-sidebar-layout', MSidebarLayout);
