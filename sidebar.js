/* Optional sidebar shell enhancement. The panel, controls, and all icons are
 * authored HTML; no UI or navigation is generated, and nothing is moved. On
 * narrow containers the panel itself becomes a modal: a manual popover in
 * the top layer, named by its `dialog-label`, with the layout's other
 * children inert while it is open. (A legacy empty
 * `<dialog data-sidebar-dialog>` is accepted; only its aria-label is read.)
 *
 * The layout re-enhances when its panel or main region is replaced, so a
 * framework may render either conditionally.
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
  #structure;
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
      if (!this.isConnected || this.hasAttribute('data-m-pending')) return;
      if (!this.#structure) {
        let parts = this.#parts();
        this.#structure = new MutationObserver(() => {
          const next = this.#parts();
          if (next[0] === parts[0] && next[1] === parts[1] && this.#cleanup) return;
          parts = next;
          this.#teardown();
          this.#enhance();
        });
        this.#structure.observe(this, { childList: true });
      }
      this.#enhance();
    });
  }

  #parts() { return [this.querySelector(':scope > m-sidebar'), this.querySelector(':scope > [data-sidebar-main]')]; }

  #enhance() {
    if (!this.isConnected || this.#cleanup || this.hasAttribute('data-m-pending')) return;
    const [sidebar, main] = this.#parts();
    const legacy = this.querySelector(':scope > dialog[data-sidebar-dialog]');
    if (!sidebar?.id || !main || !('showPopover' in sidebar)) return;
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
    let resolved = false;
    const isOpen = () => mobile && sidebar.matches(':popover-open');
    // Mobile anatomy: attributes the module adds to the panel, restored
    // when the layout leaves mobile or is cleaned up.
    const savedAttributes = new Map();
    const setAttribute = (name, value) => {
      if (!savedAttributes.has(name)) savedAttributes.set(name, sidebar.getAttribute(name));
      sidebar.setAttribute(name, value);
    };
    const restoreAttributes = () => {
      for (const [name, value] of savedAttributes) value === null ? sidebar.removeAttribute(name) : sidebar.setAttribute(name, value);
      savedAttributes.clear();
    };
    let unnamed = false;
    const setMobileAnatomy = on => {
      if (!on) return restoreAttributes();
      setAttribute('popover', 'manual');
      setAttribute('role', 'dialog');
      setAttribute('aria-modal', 'true');
      setAttribute('tabindex', '-1');
      const label = sidebar.getAttribute('dialog-label')?.trim() || legacy?.getAttribute('aria-label')?.trim();
      if (label) setAttribute('aria-label', label);
      else if (!sidebar.hasAttribute('aria-label') && !sidebar.hasAttribute('aria-labelledby') && !unnamed) {
        unnamed = true;
        console.warn('[mica sidebar] The mobile panel is a dialog and needs a name: add dialog-label="…" to <m-sidebar>.', sidebar);
      }
    };
    // While the panel is open, the rest of the layout is inert.
    const inerted = new Map();
    const setBackgroundInert = on => {
      if (on) {
        for (const el of this.children) if (el !== sidebar && !inerted.has(el)) { inerted.set(el, el.inert); el.inert = true; }
      } else {
        for (const [el, was] of inerted) el.inert = was;
        inerted.clear();
      }
    };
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
      const expanded = mobile ? isOpen() : !(rail && canRail);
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
    // After any close (ours, or a script's hidePopover()): release the
    // background and, unless something else took focus, return it to the
    // opener. WebKit can leave focus on body after hiding a popover.
    const settleClosed = () => {
      setBackgroundInert(false);
      update();
      const active = document.activeElement;
      if (mobile && (!active || active === document.body || sidebar.contains(active))) focusOpener();
    };
    const hide = () => {
      if (!isOpen()) return;
      closePopovers();
      setBackgroundInert(false);
      sidebar.hidePopover();
    };
    const open = () => {
      if (mobile) {
        if (!isOpen()) {
          setBackgroundInert(true);
          sidebar.showPopover();
          // Start at the named panel, not the first navigation action;
          // the popover already focused an authored autofocus target.
          if (!sidebar.contains(document.activeElement)) sidebar.focus({ preventScroll: true });
        }
        update();
      } else setRail(false);
    };
    const close = () => {
      if (mobile) { hide(); settleClosed(); }
      else setRail(true);
    };
    const toggle = () => blocked && !mobile ? undefined : mobile ? (isOpen() ? close() : open()) : setRail(!rail);
    const measure = () => {
      const active = document.activeElement;
      const requested = this.getAttribute('collapse') === 'icon';
      // Top-level items only: not in a subnav or a popover inside the panel
      // (the panel itself is a popover on mobile).
      const items = [...sidebar.querySelectorAll('[data-sidebar-item]')].filter(e => (e.closest('[data-sidebar-subnav], [popover]') ?? sidebar) === sidebar);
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
      if (nextMobile !== mobile || !resolved) {
        resolved = true;
        const hadSidebarFocus = sidebar.contains(active);
        closePopovers();
        hide();
        mobile = nextMobile;
        setMobileAnatomy(mobile);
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
    sidebar.addEventListener('toggle', event => {
      if (event.target === sidebar && event.newState === 'closed') settleClosed();
    }, { signal });
    // Outside dismissal. A popover's ::backdrop takes no clicks, so a click
    // beside the panel lands on the inert background, which retargets it to
    // the layout. (The click that opened the panel targets its toggle.)
    this.addEventListener('click', event => {
      if (event.target === this && isOpen()) close();
    }, { signal });
    // Escape closes the panel, as it would a modal dialog — unless a
    // popover inside it is open (that popover takes this Escape) or
    // focus is somewhere above it, like a dialog opened over the panel.
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented || !isOpen()) return;
      const target = event.target;
      if (!(target === document.body || target === document.documentElement || sidebar.contains(target))) return;
      if (sidebar.querySelector('[popover]:popover-open')) return;
      event.preventDefault();
      close();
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
      hide();
      setBackgroundInert(false);
      restoreAttributes();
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
  }

  #teardown() {
    this.#cleanup?.();
    this.#cleanup = this.#actions = this.#refresh = undefined;
  }

  disconnectedCallback() {
    this.#structure?.disconnect();
    this.#structure = undefined;
    this.#teardown();
  }
}

if (!customElements.get('m-sidebar-layout')) customElements.define('m-sidebar-layout', MSidebarLayout);
