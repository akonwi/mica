// CSS-only content components. Server-component safe. Avatar alone may
// pull in a client island (MicaModule) — and only when `blobatar` is set.

import { createElement, type ComponentProps, type ElementType, type ReactElement, type Ref } from "react";
import type { HostProps, PartProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";

// --- Badge -----------------------------------------------------------

export type BadgeProps = HostProps<VocabProps<"m-badge">>;
export function Badge(props: BadgeProps) {
  return <m-badge {...props} />;
}

// --- Avatar ----------------------------------------------------------

export type AvatarProps = HostProps<VocabProps<"m-avatar">>;
/**
 * Children (initials or one img) are the complete no-JS content. `blobatar`
 * seeds generated paint: avatar.js registers on the client after hydration.
 * `contained` insets the generated body.
 */
export function Avatar(props: AvatarProps) {
  const seeded = props.blobatar != null;
  return (
    <>
      {/* avatar.js writes inline paint properties on upgrade, which can land
          before a later boundary hydrates; that difference is expected. The
          cost: React also stops warning about other attribute mismatches on
          this one element (not its children) when it's seeded. */}
      <m-avatar suppressHydrationWarning={seeded || undefined} {...props} />
      {seeded && <MicaModule name="avatar" />}
    </>
  );
}

// --- Skeleton --------------------------------------------------------

export type SkeletonProps = HostProps<VocabProps<"m-skeleton">>;
/** One contentless placeholder box. Size it with `style={{ "--skeleton-width": "60%" }}`. */
export function Skeleton(props: SkeletonProps) {
  return <m-skeleton {...props} />;
}

// --- Card ------------------------------------------------------------

export type CardProps = HostProps<VocabProps<"m-card">>;
export function Card(props: CardProps) {
  return <m-card {...props} />;
}

export type CardHeaderProps = HostProps<VocabProps<"m-card-header">>;
export function CardHeader(props: CardHeaderProps) {
  return <m-card-header {...props} />;
}

export type CardBodyProps = HostProps<VocabProps<"m-card-body">>;
export function CardBody(props: CardBodyProps) {
  return <m-card-body {...props} />;
}

export type CardFooterProps = HostProps<VocabProps<"m-card-footer">>;
export function CardFooter(props: CardFooterProps) {
  return <m-card-footer {...props} />;
}

// --- Callout ---------------------------------------------------------
// Icons: put `data-callout-icon` (and aria-hidden) directly on your svg,
// as a direct child before CalloutBody.

export type CalloutProps = HostProps<VocabProps<"m-callout">>;
export function Callout(props: CalloutProps) {
  return <m-callout {...props} />;
}

/**
 * A part: renders `fallback` (or `as`) with the hook attribute. The hook is
 * applied last, so the documented contract can't be overridden by props.
 */
function part<D extends ElementType>(displayName: string, hook: string, fallback: D) {
  const hookProps = { [hook]: "" };
  function Part<T extends ElementType = D>({ as, ...props }: PartProps<T>): ReactElement {
    return createElement(as ?? fallback, { ...props, ...hookProps });
  }
  Part.displayName = displayName;
  return Part;
}

export const CalloutBody = part("CalloutBody", "data-callout-body", "div");
/** Renders a paragraph; pass `as="h3"` (etc.) for the heading level that fits the page. */
export const CalloutTitle = part("CalloutTitle", "data-callout-title", "p");
export const CalloutActions = part("CalloutActions", "data-callout-actions", "div");

/** Trailing dismiss button. Behavior is yours: set `hidden` on the callout and move focus. */
export function CalloutDismiss(props: Omit<ComponentProps<"button">, "style"> & { style?: Style }) {
  return <button type="button" data-variant="ghost" {...props} data-callout-dismiss="" />;
}

// --- List ------------------------------------------------------------

export type ListProps = Omit<ComponentProps<"ol">, "ref" | "style"> & {
  /** Render an `ol` instead of a `ul`. */
  ordered?: boolean;
  dividers?: "none";
  style?: Style;
  ref?: Ref<HTMLOListElement | HTMLUListElement>;
};
/** Native ul (or ol with `ordered`) with role="list", kept for Safari when markers are removed. */
export function List({ ordered, dividers, ...props }: ListProps): ReactElement {
  return createElement(ordered ? "ol" : "ul", {
    "data-dividers": dividers,
    role: "list",
    ...props,
    "data-list": "",
  });
}

export function ListItem(props: Omit<ComponentProps<"li">, "style"> & { style?: Style }) {
  return <li {...props} />;
}

export const ListLeading = part("ListLeading", "data-list-leading", "div");
export const ListBody = part("ListBody", "data-list-body", "div");
/** Renders a paragraph; pass `as` for the element that fits (strong, h3, a…). */
export const ListTitle = part("ListTitle", "data-list-title", "p");
export const ListDescription = part("ListDescription", "data-list-description", "p");
export const ListMeta = part("ListMeta", "data-list-meta", "div");
export const ListActions = part("ListActions", "data-list-actions", "div");
export const ListTrailing = part("ListTrailing", "data-list-trailing", "div");
