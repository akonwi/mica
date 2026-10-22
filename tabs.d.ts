/* Type declarations for mica/tabs.js — side-effect module.
 * Registers <m-tabs>: roving tabindex, arrow keys, aria-selected wiring,
 * selected-tab reveal, and directional overflow markers. Rescans when tabs
 * or panels are added or removed, keeping the current selection.
 */
/** Fired (bubbling) when the user selects a different tab. */
export type MTabsChangeEvent = CustomEvent<{ index: number }>;
export interface MTabsElement extends HTMLElement {
  /** Index of the selected tab, or -1 before enhancement. */
  readonly selectedIndex: number;
  /** Select a tab from script. Silent: fires no m-on-change. Out of range is ignored. */
  select(index: number): void;
  // Typed on the element, not the global event map: other modules fire an
  // `m-on-change` with their own detail, and it bubbles. Check
  // `event.target === tabs` before reading `detail.index`.
  addEventListener(type: "m-on-change", listener: (this: MTabsElement, event: MTabsChangeEvent) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: MTabsElement, event: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
}
declare global {
  interface HTMLElementTagNameMap {
    "m-tabs": MTabsElement;
  }
}
