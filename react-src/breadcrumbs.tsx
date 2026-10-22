// Breadcrumbs: a native nav > ol trail. The optional ancestor overflow is a
// native details disclosure; breadcrumbs.js (loaded on the client) adds
// placement, Escape, outside-click, and focus-out dismissal. Server-safe.
//
//   <Breadcrumbs aria-label="Breadcrumb">
//     <BreadcrumbOverflow label="Show ancestor pages">
//       <li><a href="/">Workspace</a></li>
//     </BreadcrumbOverflow>
//     <li><a href="/projects">Projects</a></li>
//     <li><BreadcrumbCurrent>Website refresh</BreadcrumbCurrent></li>
//   </Breadcrumbs>

import { createElement, type ComponentProps, type ElementType, type ReactElement, type ReactNode } from "react";
import type { PartProps, Style } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";

type Native<T extends "nav" | "li"> = Omit<ComponentProps<T>, "style"> & { style?: Style };

/** The trail. Children are list items. Give it an aria-label. */
export function Breadcrumbs({ children, ...props }: Native<"nav">) {
  return (
    <nav {...props} data-breadcrumbs="">
      <ol role="list">{children}</ol>
    </nav>
  );
}

/** The current page label (aria-current="page"); a span by default. */
export function BreadcrumbCurrent<T extends ElementType = "span">({ as, ...props }: PartProps<T>): ReactElement {
  return createElement(as ?? "span", { "aria-current": "page", ...props });
}

export type BreadcrumbOverflowProps = Omit<Native<"li">, "children"> & {
  /** Accessible name of the disclosure trigger, e.g. "Show ancestor pages". */
  label: string;
  /** Trigger content; an ellipsis by default. */
  summary?: ReactNode;
  /** The hidden ancestors, as list items. */
  children?: ReactNode;
};
/** Collapsed ancestors in a disclosure: a list item of its own in the trail. */
export function BreadcrumbOverflow({ label, summary = "…", children, ...props }: BreadcrumbOverflowProps) {
  return (
    <li {...props}>
      <m-breadcrumb-overflow>
        <details>
          <summary aria-label={label}>{summary}</summary>
          <ol data-breadcrumb-menu="" role="list">
            {children}
          </ol>
        </details>
      </m-breadcrumb-overflow>
      <MicaModule name="breadcrumbs" />
    </li>
  );
}
