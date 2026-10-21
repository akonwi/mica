// Type-level fixtures for the React layer; checked by `tsc -p tsconfig.json`
// (run from tools/react.test.tsx). Every @ts-expect-error is an assertion:
// if the line stops being an error, typechecking fails.
import { useRef, type CSSProperties } from "react";
import * as M from "../../react-src/index.js";

const plainStyle: CSSProperties = { color: "red" };

export function Valid() {
  const ref = useRef<HTMLElement>(null);
  return (
    <M.VStack ref={ref} gap="lg" align="center" id="x" onClick={() => {}}>
      <M.HStack justify="between" wrap />
      <M.Sidecar side="end" sideWidth="md" />
      <M.Callout variant="neutral" />
      <M.ListTitle as="h3" />
      <M.ListTitle as="a" href="/notes/1">Note</M.ListTitle>
      <M.ListMeta as="time" dateTime="2026-09-06">Today</M.ListMeta>
      <M.ListTitle ref={useRef<HTMLParagraphElement>(null)} />
      <M.List ordered start={3} reversed ref={useRef<HTMLOListElement>(null)} />
      <M.List ref={useRef<HTMLUListElement>(null)} />
      <M.Skeleton style={{ "--skeleton-width": "60%" }} />
      <M.Box style={plainStyle} />
      <M.Avatar blobatar="seed" contained />
    </M.VStack>
  );
}

export function Invalid() {
  return (
    <>
      {/* @ts-expect-error not a gap token */}
      <M.VStack gap="huge" />
      {/* @ts-expect-error vstack has no justify */}
      <M.VStack justify="center" />
      {/* @ts-expect-error hstack justify has no stretch */}
      <M.HStack justify="stretch" />
      {/* @ts-expect-error grid min stops at lg */}
      <M.Grid min="xl" />
      {/* @ts-expect-error badge has no neutral variant */}
      <M.Badge variant="neutral" />
      {/* @ts-expect-error a paragraph has no href; `as="a"` is required */}
      <M.ListTitle href="/x" />
      {/* @ts-expect-error contained is boolean */}
      <M.Avatar contained="yes" />
    </>
  );
}

// --- types/react.d.ts matches the vocabulary exactly -------------------
// The JSX typings are hand-maintained (vendorable, standalone). For every
// vocab tag, the attributes they declare beyond HTMLAttributes must equal
// what mica.css styles — no missing values, and no extras that do nothing.
// A mismatch names the tag in the error.
import type { DetailedHTMLProps, HTMLAttributes, JSX } from "react";
import type { vocab } from "../../react-src/internal/vocab.js";
import type { PropType } from "../../react-src/internal/types.js";

type V = typeof vocab;
type Base = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
type Typings<Tag extends keyof V> = {
  [K in Exclude<keyof JSX.IntrinsicElements[Tag], keyof Base>]-?: NonNullable<JSX.IntrinsicElements[Tag][K]>;
};
type Expected<Tag extends keyof V> = { -readonly [K in keyof V[Tag]]-?: PropType<V[Tag][K]> };
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

export const typingsMatchVocab: { [Tag in keyof V]: true } = {} as {
  [Tag in keyof V]: Equal<Typings<Tag>, Expected<Tag>>;
};
