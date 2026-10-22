"use client";
// Combobox: <m-combobox> over a native input + datalist, enhanced by
// combobox.js (loaded on the client): ARIA combobox/listbox, filtering,
// keyboard and pointer selection. Without the module the native datalist
// autocomplete still works.
//
//   <Combobox filter="manual" status={loading ? "Searching…" : null}
//             onOptionSelect={({ key }) => pick(key)}>
//     <ComboboxInput aria-label="Location" value={q} onChange={…} />
//     <ComboboxOptions>
//       <option value="Paris" data-key="paris-fr" label="Île-de-France, France" />
//     </ComboboxOptions>
//   </Combobox>
//
// The input stays a normal (controlled or uncontrolled) input: choosing an
// option writes its value and fires the input's ordinary events, so
// onChange sees it. onOptionSelect adds the option's identity (data-key).

import { createContext, use, useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import type { HostProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { useMergedRef } from "./internal/open-state.js";
import { usePending } from "./internal/pending.js";

const ComboboxContext = createContext<string | null>(null);

function useListId(part: string): string {
  const id = use(ComboboxContext);
  if (id === null) throw new Error(`${part} must be rendered inside <Combobox>.`);
  return id;
}

export type ComboboxOption = { key: string; value: string };

export type ComboboxProps = HostProps<
  VocabProps<"m-combobox"> & {
    /**
     * Live status shown in the popup (loading, no results, errors); null or
     * omitted when idle. Pass the prop from the first render if you'll use
     * it: the status element is created once.
     */
    status?: ReactNode;
    /** An option was chosen (after the input's own input/change events). */
    onOptionSelect?: (option: ComboboxOption) => void;
    children?: ReactNode;
  }
>;
export function Combobox({ status, onOptionSelect, ref, children, ...props }: ComboboxProps) {
  const listId = useId();
  const local = useRef<HTMLElement>(null);
  const merged = useMergedRef(local, ref);
  const onSelectRef = useRef(onOptionSelect);
  onSelectRef.current = onOptionSelect;
  // combobox.js moves the status element into its popup. Rendered first and
  // for the component's whole life, React never needs it as an insertion
  // reference or removes it, so the move is safe.
  const hasStatus = useRef(status !== undefined).current;

  useEffect(() => {
    const el = local.current;
    if (!el) return;
    const onChange = (event: Event) => {
      if (event.target === el) onSelectRef.current?.((event as CustomEvent<ComboboxOption>).detail);
    };
    el.addEventListener("m-on-change", onChange);
    return () => el.removeEventListener("m-on-change", onChange);
  }, []);

  return (
    <ComboboxContext value={listId}>
      <m-combobox {...props} {...usePending()} ref={merged}>
        {hasStatus && (
          <p role="status" hidden={status == null || status === false}>
            {status}
          </p>
        )}
        {children}
      </m-combobox>
      <MicaModule name="combobox" />
    </ComboboxContext>
  );
}

/** The input, wired to the options. Give it an accessible name. */
export function ComboboxInput(props: Omit<ComponentProps<"input">, "list" | "style"> & { style?: Style }) {
  // combobox.js swaps `list` for ARIA attributes on this input, but only
  // after hydration (data-m-pending on the host).
  return <input {...props} list={useListId("ComboboxInput")} />;
}

/** The datalist: native <option value label data-key> children, the sole source of options. */
export function ComboboxOptions(props: Omit<ComponentProps<"datalist">, "id" | "style"> & { style?: Style }) {
  return <datalist {...props} id={useListId("ComboboxOptions")} />;
}
