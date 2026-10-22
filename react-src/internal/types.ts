import type { ComponentPropsWithRef, CSSProperties, ElementType, HTMLAttributes, Ref } from "react";
import type { fullVocab } from "./vocab.js";

/** `style` that also accepts mica's custom-property escape hatch: `{ "--gap": "2.5rem" }`. */
export type Style = CSSProperties | (CSSProperties & { [custom: `--${string}`]: string | number | undefined });

/** Props every mica component accepts: the host element's attributes plus a ref. */
export type HostProps<Own = {}, E extends HTMLElement = HTMLElement> =
  Own & Omit<HTMLAttributes<E>, keyof Own | "style"> & { ref?: Ref<E>; style?: Style };

/**
 * Parts whose element is the author's choice ("use an appropriate native
 * element"): `as` picks the element, and its own props come with it
 * (`<ListTitle as="a" href="…">`).
 */
export type PartProps<T extends ElementType> = { as?: T } & Omit<ComponentPropsWithRef<T>, "as" | "style"> & {
  style?: Style;
};

// --- props derived from the vocabulary --------------------------------

type V = typeof fullVocab;
type Camel<S extends string> = S extends `${infer H}-${infer T}` ? `${H}${Capitalize<Camel<T>>}` : S;
export type PropType<X> = X extends readonly (infer U)[] ? U : X extends true ? boolean : X extends StringConstructor ? string : never;

/** An element's attribute vocabulary as optional props; kebab attributes become camelCase. */
export type VocabProps<Tag extends keyof V> = {
  [K in keyof V[Tag] & string as Camel<K>]?: PropType<V[Tag][K]>;
};
