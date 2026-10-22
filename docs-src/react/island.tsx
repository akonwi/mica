// Shared by the server render (tools/docs-react.tsx) and the client
// (client.tsx): the same tree on both sides, so hydration matches.
import { createElement, useEffect, type ComponentType, type ReactNode } from "react";

/** An example: a node, or a component (for examples with state). */
export type Renderable = ReactNode | ComponentType;

/** An island's root. Marks its container once hydrated (checks wait on it). */
export function Island({ node, container }: { node: Renderable; container?: Element }) {
  useEffect(() => container?.setAttribute("data-hydrated", ""), [container]);
  return typeof node === "function" ? createElement(node as ComponentType) : node;
}
