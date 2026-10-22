// Client entry for the React docs: hydrates each live example on the page
// as its own root. The build generates one entry per page that calls this
// with the page's examples (tools/docs-react.tsx).
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { Island, type Renderable } from "./island";

export function hydrateIslands(examples: Record<string, Renderable>): void {
  for (const container of document.querySelectorAll<HTMLElement>("[data-example]")) {
    const key = container.dataset.example!;
    if (!(key in examples)) continue;
    hydrateRoot(container, createElement(Island, { node: examples[key], container }), {
      identifierPrefix: `${key}-`,
      onRecoverableError: (error) => console.error(`[example ${key}]`, error),
    });
  }
}
