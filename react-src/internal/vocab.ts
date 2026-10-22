// The attribute vocabulary of mica's CSS-only elements, as data.
//
// This is the React layer's mirror of the attribute selectors in mica.css.
// Prop types below derive from it, and tools/react.test.tsx asserts it
// against the stylesheet in both directions — a value the CSS styles but
// React rejects, or a value React accepts but the CSS ignores, fails the
// test. Not part of the public API.

export const Bool = true;
export const Str = String;

const gap = ["none", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"] as const;
const align = ["start", "center", "end", "stretch"] as const;
export type Gap = (typeof gap)[number];
export type Align = (typeof align)[number];

export const vocab = {
  "m-vstack": { gap, align },
  "m-hstack": { gap, align, justify: ["start", "center", "end", "between"], wrap: Bool },
  "m-zstack": { align, justify: ["start", "center", "end", "stretch"] },
  "m-center": { max: ["xs", "sm", "md", "lg", "xl"], gutter: ["sm", "md", "lg"] },
  "m-box": { pad: ["none", "xs", "sm", "md", "lg", "xl"] },
  "m-grid": { gap, min: ["xs", "sm", "md", "lg"] },
  "m-sidecar": { gap, side: ["end"], "side-width": ["xs", "sm", "md"] },
  "m-switcher": { gap, threshold: ["sm", "md", "lg", "xl"] },
  "m-reel": { gap, snap: ["none", "mandatory"] },
  "m-frame": { ratio: ["square", "16:9", "4:3", "3:2", "2:1", "9:16"] },
  "m-cover": { gap, pad: ["none", "sm", "md", "lg", "xl"] },
  "m-badge": { variant: ["primary", "success", "warning", "danger"], count: Bool },
  "m-callout": { variant: ["neutral", "success", "warning", "danger"] },
  "m-avatar": { blobatar: Str, contained: Bool },
  "m-card": {},
  "m-card-header": { divider: Bool },
  "m-card-body": { flush: Bool, divider: Bool },
  "m-card-footer": { divider: Bool },
  "m-skeleton": {},
  "m-segmented": {},
  "m-stepper": {},
  "m-table-scroll": {},
  "m-tabs": { variant: ["underline"] },
  "m-command-list": { dividers: Bool },
  "m-command-group": {},
  "m-header": { align: ["start", "end"] },
  "m-sidebar-layout": { variant: ["docked", "inset"] },
  "m-sidebar": {},
} as const;

/**
 * Attributes read by enhancement modules rather than styled by CSS, so the
 * stylesheet test can't see them. Typed from the module docs; the JSX
 * typings must match `vocab` and this together.
 */
export const moduleVocab = {
  "m-command-palette": { filter: ["manual"] },
  "m-combobox": { filter: ["manual"] },
  "m-menu": { align: ["start", "end"] },
  "m-sidebar-layout": { collapse: ["icon"], persist: ["false"] },
  "m-sidebar": { "dialog-label": Str },
} as const;

type Merged<A, B> = {
  [K in keyof A | keyof B]: (K extends keyof A ? A[K] : {}) & (K extends keyof B ? B[K] : {});
};
/** Everything an element accepts: styled (`vocab`) plus module-read, merged per tag. */
export const fullVocab = Object.fromEntries(
  [...new Set([...Object.keys(vocab), ...Object.keys(moduleVocab)])].map((tag) => [
    tag,
    { ...(vocab as Record<string, object>)[tag], ...(moduleVocab as Record<string, object>)[tag] },
  ]),
) as Merged<typeof vocab, typeof moduleVocab>;

/** data-variant / data-size on button and .btn (native elements, so not in `vocab`). */
export const buttonVocab = {
  "data-variant": ["primary", "ghost", "danger"],
  "data-size": ["small", "large"],
} as const;

/** Values the docs name explicitly but the CSS styles by omission. */
export const documentedDefaults: Partial<Record<keyof typeof vocab, Record<string, string[]>>> = {
  "m-callout": { variant: ["neutral"] },
  "m-header": { align: ["start"] },
  "m-sidebar-layout": { variant: ["docked"] },
};

