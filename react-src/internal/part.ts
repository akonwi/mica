// Parts: a documented hook attribute stamped on an element of the author's
// choosing. Server-safe (no hooks).
import { createElement, type ElementType, type ReactElement } from "react";
import type { PartProps } from "./types.js";

export type Part<D extends ElementType> = (<T extends ElementType = D>(props: PartProps<T>) => ReactElement) & {
  displayName: string;
};

/**
 * `hooks` are the documented contract and always win over props;
 * `defaults` (role, tabIndex, aria-hidden…) are applied first, so authors
 * can override them.
 */
export function part<D extends ElementType>(
  displayName: string,
  fallback: D,
  hooks: Record<string, string>,
  defaults: Record<string, unknown> = {},
): Part<D> {
  function Part<T extends ElementType = D>({ as, ...props }: PartProps<T>): ReactElement {
    return createElement(as ?? fallback, { ...defaults, ...props, ...hooks });
  }
  Part.displayName = displayName;
  return Part;
}
