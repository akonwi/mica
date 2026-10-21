// Controls that are native elements plus mica vocabulary or anatomy.
// Server-component safe: no hooks; behavior is the browser's.
//
// Plain native elements need no component — write <input>, <textarea>,
// <select>, <fieldset>, <progress>, <meter>, radios, and data-tip
// directly; mica styles them as they are.

import { createElement, type ComponentProps, type ElementType, type JSX, type ReactElement } from "react";
import type { HostProps, PartProps, Style } from "./internal/types.js";
import { cx } from "./internal/cx.js";
import type { buttonVocab } from "./internal/vocab.js";

type Native<T extends keyof JSX.IntrinsicElements> = Omit<ComponentProps<T>, "style"> & { style?: Style };

// --- Button ----------------------------------------------------------

export type ButtonVariant = (typeof buttonVocab)["data-variant"][number];
export type ButtonSize = (typeof buttonVocab)["data-size"][number];
// variant/size are mica's; they replace any same-named prop of the element
// (`as="input"` has a native `size`).
export type ButtonProps<T extends ElementType = "button"> = Omit<PartProps<T>, "variant" | "size"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/**
 * A native button with mica's variants. With `as` (a link, a router Link),
 * renders that element dressed as a button (`.btn`), keeping its native
 * behavior. `type` keeps the native default (submit), as in plain markup.
 */
export function Button<T extends ElementType = "button">({
  as,
  variant,
  size,
  className,
  ...props
}: ButtonProps<T>): ReactElement {
  const element = as ?? "button";
  return createElement(element, {
    ...props,
    className: element === "button" ? className : cx("btn", className),
    "data-variant": variant,
    "data-size": size,
  });
}

// --- Switch ----------------------------------------------------------

/** A native checkbox with the switch role. Wrap it in a label (or use htmlFor). */
export function Switch(props: Omit<Native<"input">, "type" | "role">) {
  return <input {...props} type="checkbox" role="switch" />;
}

// --- Stepper ---------------------------------------------------------
// Positional contract: Previous, the current value (your own element:
// time, span, output), Next, then optional Reset.

export type StepperProps = HostProps;
export function Stepper(props: StepperProps) {
  return <m-stepper role="group" {...props} />;
}

export function StepperPrevious(props: Native<"button">) {
  return <button type="button" {...props} data-step="previous" />;
}

export function StepperNext(props: Native<"button">) {
  return <button type="button" {...props} data-step="next" />;
}

export function StepperReset(props: Native<"button">) {
  return <button type="button" {...props} data-reset="" />;
}
