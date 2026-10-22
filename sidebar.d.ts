/* Type declarations for mica/sidebar.js — side-effect module.
 * Registers <m-sidebar-layout>: mobile modal dialog, optional desktop icon
 * rail, toggle/close wiring, and remembered collapse preference.
 */
export interface MSidebarToggleDetail {
  /** Mobile: the dialog is open. Desktop: the panel is expanded (not the rail). */
  expanded: boolean;
  /** The layout is below its mobile width (the panel lives in the dialog). */
  mobile: boolean;
}
/** Fired (bubbling) whenever `expanded` or `mobile` changes, and once when enhancement resolves. */
export type MSidebarToggleEvent = CustomEvent<MSidebarToggleDetail>;
export interface MSidebarLayoutElement extends HTMLElement {
  open(): void;
  close(): void;
  toggle(): void;
  addEventListener(type: "m-on-toggle", listener: (this: MSidebarLayoutElement, event: MSidebarToggleEvent) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: MSidebarLayoutElement, event: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
}
declare global {
  interface HTMLElementTagNameMap {
    "m-sidebar": HTMLElement;
    "m-sidebar-layout": MSidebarLayoutElement;
  }
}
