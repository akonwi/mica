"use client";
// Choice controls that need React state beyond native attributes.

import { createContext, use, useId, useLayoutEffect, useRef, type ComponentProps } from "react";
import type { HostProps, Style } from "./internal/types.js";
import { useControllable, useMergedRef } from "./internal/open-state.js";

// --- Checkbox --------------------------------------------------------

export type CheckboxProps = Omit<ComponentProps<"input">, "type" | "style"> & {
  style?: Style;
  /**
   * The native mixed state. It's a DOM property, not an attribute, so it
   * applies after hydration; a click clears it natively, as in plain HTML,
   * until the next render re-applies the prop.
   */
  indeterminate?: boolean;
};
export function Checkbox({ indeterminate, ref, ...props }: CheckboxProps) {
  const local = useRef<HTMLInputElement>(null);
  const merged = useMergedRef(local, ref);
  useLayoutEffect(() => {
    // Only when the prop is given: an omitted prop leaves a mixed state set
    // through the ref alone.
    if (local.current && indeterminate !== undefined) local.current.indeterminate = indeterminate;
  });
  return <input {...props} ref={merged} type="checkbox" />;
}

// --- Segmented -------------------------------------------------------
// m-segmented fuses a native radio group. Segmented shares the group's
// name and value; each SegmentedOption is a label wrapping a native radio,
// so keyboard, focus, form values, and semantics stay native. Name the
// group with a surrounding <fieldset><legend>.

type SegmentedContext = {
  name: string;
  value: string | undefined;
  controlled: boolean;
  defaultValue: string | undefined;
  select: (value: string) => void;
  disabled?: boolean;
};
const SegmentedContext = createContext<SegmentedContext | null>(null);

export type SegmentedProps = HostProps<{
  /** Form field name shared by the radios. Generated when omitted. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}>;
export function Segmented({ name, value, defaultValue, onValueChange, disabled, ...props }: SegmentedProps) {
  const autoName = useId();
  const [current, select] = useControllable<string | undefined>(value, defaultValue, (v) => v !== undefined && onValueChange?.(v));
  return (
    <SegmentedContext
      value={{ name: name ?? autoName, value: current, controlled: value !== undefined, defaultValue, select, disabled }}
    >
      <m-segmented {...props} />
    </SegmentedContext>
  );
}

export type SegmentedOptionProps = Omit<ComponentProps<"input">, "type" | "name" | "value" | "checked" | "defaultChecked" | "style"> & {
  value: string;
  /** Styles the visible segment (the label). */
  style?: Style;
};
/**
 * One segment: a label wrapping a native radio. Props go to the radio
 * (`ref`, `id`, `required`, `form`, aria-*), except `className` and
 * `style`, which style the visible segment, and `children`, its label text.
 */
export function SegmentedOption({ value, disabled, children, className, style, onChange, ...props }: SegmentedOptionProps) {
  const group = use(SegmentedContext);
  if (!group) throw new Error("SegmentedOption must be rendered inside <Segmented>.");
  const checked = group.controlled ? { checked: group.value === value } : { defaultChecked: group.defaultValue === value };
  return (
    <label className={className} style={style}>
      <input
        {...props}
        type="radio"
        name={group.name}
        value={value}
        disabled={disabled ?? group.disabled}
        onChange={(e) => {
          onChange?.(e);
          if (e.currentTarget.checked) group.select(value);
        }}
        {...checked}
      />{" "}
      {children}
    </label>
  );
}
