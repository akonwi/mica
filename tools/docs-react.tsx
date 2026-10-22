// The React edition of the docs (docs/react/<slug>.html), built by
// tools/build-docs.ts.
//
// The HTML page (docs-src/pages/<slug>.html) stays the single source of the
// prose and API tables. Two markers tie it to the React page in
// docs-src/react/<slug>/:
//
//   <… data-example="key">  a live example. examples.tsx exports
//                           { key: node or component }; the React edition
//                           server-renders it into this element and
//                           hydrates it as its own root (an island).
//   <pre data-code="key">   a code block. code/<key>.tsx IS the snippet:
//                           its text is shown beside the HTML (JSX | HTML),
//                           and its default export must render that HTML.
//                           On a script block (language-javascript), the
//                           snippet replaces it: the React way to do what
//                           the script does (event wiring differs). Nothing
//                           to compare: it's typechecked, and the page's
//                           live example (with behavior.ts) is the proof.
//
// Every marker needs its React counterpart and every React example or
// snippet needs its marker, so the editions can't drift. Every HTML code
// block needs data-code: one without a React side can't stay unnoticed.
//
// Code file shape (the shown text is the file, minus the wrapper):
//
//   import { VStack } from "@akonwi/mica/react";
//
//   export default (
//     <VStack gap="sm">…</VStack>
//   );
//
// `export default function Example() {…}` shows as written (for snippets
// that need state). `export default null;` shows only the file's comments,
// for snippets with no React markup (a module the component loads).
// Intentional markup differences go in one line, with a reason above it:
//
//   // parity: React pairs tabs by generated id, not position.
//   export const parity = { names: ["id", "aria-controls"] };

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import { decodeHTML } from "entities";
import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { highlight, highlightCodeBlocks } from "./docs-highlight";
import { normalize, type Drop } from "./markup-parity";
import { Island, type Renderable } from "../docs-src/react/island";

const ROOT = dirname(import.meta.dir);
export const REACT_SOURCE = join(ROOT, "docs-src", "react");

export type CodeExample = { key: string; file: string; source: string; display: string; node: Renderable; drop: Drop };
export type ReactPage = { slug: string; examples: Record<string, Renderable>; hasExamples: boolean; code: Map<string, CodeExample> };

const render = (node: Renderable): ReactNode => (typeof node === "function" ? createElement(node as ComponentType) : node);
// React 19 hoists a preload <link> for every <img>; that's React's, not the page's.
const stripPreloads = (html: string) => html.replace(/<link rel="preload"[^>]*\/>/g, "");

/** Slugs with a React page: directories in docs-src/react/. */
export function reactSlugs(): string[] {
  return readdirSync(REACT_SOURCE)
    .filter((name) => name !== "examples" && !name.startsWith("_") && !name.startsWith(".") && statSync(join(REACT_SOURCE, name)).isDirectory())
    .sort();
}

/**
 * Example apps (examples/<name>.html, embedded or linked by pages) with a
 * React version in docs-src/react/examples/<name>/: the same marker
 * contract, with the HTML document's <body data-example="app"> as the one
 * island. Built to docs/react/examples/<name>.html.
 */
export const EXAMPLES_SOURCE = join(REACT_SOURCE, "examples");
const SOURCE_URL = "https://github.com/akonwi/mica/blob/main";
export function reactExampleNames(): string[] {
  if (!existsSync(EXAMPLES_SOURCE)) return [];
  return readdirSync(EXAMPLES_SOURCE).filter((name) => statSync(join(EXAMPLES_SOURCE, name)).isDirectory()).sort();
}

/** What has a React version, for rebasing links into the React edition. */
export type Editions = { pages: Set<string>; examples: Set<string> };

/**
 * A relative URL in a document at `from` (a site path), rewritten for the
 * same content at `to`: pointing at the React version of a docs page or
 * example when there is one. Absolute URLs, fragments, and queries stay.
 */
export function rebase(url: string, from: string, to: string, editions: Editions): string {
  if (/^([a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(url) || !url) return url;
  const target = new URL(url, `http://site${from}`);
  let path = target.pathname;
  const page = path.match(/^\/docs\/([\w-]+)\.html$/)?.[1];
  const example = path.match(/^\/examples\/([\w-]+)\.html$/)?.[1];
  // An example app's script: its React version's source instead (a .tsx
  // served from the site would download, not display).
  const script = path.match(/^\/examples\/([\w-]+)\.js$/)?.[1];
  if (script && editions.examples.has(script)) return `${SOURCE_URL}/docs-src/react/examples/${script}/examples.tsx`;
  if (page && editions.pages.has(page)) path = `/docs/react/${page}.html`;
  else if (example && editions.examples.has(example)) path = `/docs/react/examples/${example}.html`;
  const base = to.split("/").slice(1, -1);
  const parts = path.split("/").slice(1);
  let common = 0;
  while (common < base.length && common < parts.length - 1 && base[common] === parts[common]) common++;
  return "../".repeat(base.length - common) + parts.slice(common).join("/") + target.search + target.hash;
}

/** Every href/src in real markup (not code text), rebased. */
async function rebaseDocument(html: string, from: string, to: string, editions: Editions): Promise<string> {
  const rewrite = (name: string) => ({
    element(element: HTMLRewriterTypes.Element) {
      const value = element.getAttribute(name);
      if (value !== null) element.setAttribute(name, rebase(value, from, to, editions));
    },
  });
  return await new HTMLRewriter().on("[href]", rewrite("href")).on("[src]", rewrite("src")).transform(new Response(html)).text();
}

/** The snippet as shown: the file without its export wrapper and parity config. */
export function codeDisplay(source: string, file: string): string {
  const lines: string[] = [];
  for (const line of source.replace(/\s+$/, "").split("\n")) {
    if (/^export const parity\b/.test(line)) {
      if (!/^\/\/ parity: \S/.test(lines.at(-1) ?? "")) throw new Error(`${file}: \`export const parity\` needs a \`// parity: reason\` line above it`);
      if (!line.trimEnd().endsWith(";")) throw new Error(`${file}: keep \`export const parity\` on one line`);
      while (/^\/\/ parity:/.test(lines.at(-1) ?? "")) lines.pop();
      continue;
    }
    lines.push(line);
  }
  let text = lines.join("\n");
  const wrapped = /^export default \(\n([\s\S]*?)\n\);$/m;
  const inline = /^export default (<.*>);$/m;
  if (wrapped.test(text)) text = text.replace(wrapped, (_, body: string) => dedent(body));
  else if (inline.test(text)) text = text.replace(inline, "$1");
  else if (/^export default null;$/m.test(text)) text = text.replace(/^export default null;$/m, "");
  else if (!/^export default function \w+\(/m.test(text)) {
    throw new Error(`${file}: export default (\n  <jsx />\n);, a single-line element, a function component, or null`);
  }
  text = text.replace(/\n{3,}/g, "\n\n").trim();
  if (!text) throw new Error(`${file}: shows nothing`);
  return text;
}

function dedent(text: string): string {
  const lines = text.split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(indent)).join("\n");
}

export async function loadReactPage(slug: string): Promise<ReactPage> {
  const dir = join(REACT_SOURCE, slug);
  const examplesFile = join(dir, "examples.tsx");
  const hasExamples = existsSync(examplesFile);
  const examples: Record<string, Renderable> = hasExamples ? (await import(examplesFile)).default : {};
  const code = new Map<string, CodeExample>();
  const codeDir = join(dir, "code");
  if (existsSync(codeDir)) {
    for (const name of readdirSync(codeDir).filter((f) => f.endsWith(".tsx")).sort()) {
      const file = join(codeDir, name);
      const source = readFileSync(file, "utf8");
      const mod = await import(file);
      code.set(name.slice(0, -4), {
        key: name.slice(0, -4),
        file: file.slice(ROOT.length + 1),
        source,
        display: codeDisplay(source, file.slice(ROOT.length + 1)),
        node: mod.default,
        drop: mod.parity ?? {},
      });
    }
  }
  return { slug, examples, hasExamples, code };
}

type Block = { key: string | null; whole: string; preAttributes: string; codeAttributes: string; content: string; language: string };

/** The <pre><code> blocks of an HTML page body. */
export function codeBlocks(body: string): Block[] {
  return [...body.matchAll(/<pre\b([^>]*)>\s*<code\b([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/g)].map((m) => ({
    key: m[1].match(/\bdata-code="([^"]+)"/)?.[1] ?? null,
    whole: m[0],
    preAttributes: m[1],
    codeAttributes: m[2],
    content: m[3],
    language: m[2].match(/\blanguage-([\w-]+)/)?.[1] ?? "html",
  }));
}

/** Markers without React counterparts, React without markers, and markup that doesn't match. */
export function pageErrors(page: ReactPage, body: string, editions: Editions): string[] {
  const errors: string[] = [];
  const where = `docs-src/pages/${page.slug}.html`;
  // An embedded or linked example app must have its React version too.
  for (const [, name] of body.matchAll(/\b(?:src|href)="(?:\.\.\/)?examples\/([\w-]+)\.html"/g)) {
    if (!editions.examples.has(name)) errors.push(`${where}: links examples/${name}.html, which has no docs-src/react/examples/${name}/`);
  }
  const blocks = codeBlocks(body);
  for (const block of blocks) {
    if (!block.key && block.language === "html") errors.push(`${where}: an HTML code block without data-code`);
  }
  const keyed = new Map(blocks.filter((b) => b.key).map((b) => [b.key!, b]));
  for (const key of keyed.keys()) if (!page.code.has(key)) errors.push(`${where}: data-code="${key}" has no docs-src/react/${page.slug}/code/${key}.tsx`);
  for (const [key, code] of page.code) {
    const block = keyed.get(key);
    if (!block) { errors.push(`${code.file}: no <pre data-code="${key}"> in ${where}`); continue; }
    if (block.language !== "html") {
      // Shown, not compared: typechecked by tools/react.test.tsx.
      if (block.language !== "javascript") errors.push(`${where}: data-code="${key}" on a ${block.language} block (html or javascript)`);
      continue;
    }
    const drop = { ...code.drop, pairs: [...(code.drop.pairs ?? []), 'data-m-pending=""'] };
    let rendered: string;
    try {
      rendered = code.node === null ? "" : stripPreloads(renderToStaticMarkup(render(code.node)));
    } catch (error) {
      errors.push(`${code.file}: render failed: ${error}`);
      continue;
    }
    const react = normalize(rendered, drop);
    const html = normalize(decodeHTML(block.content), drop);
    const at = react.findIndex((token, i) => token !== html[i]);
    if (at !== -1 || react.length !== html.length) {
      const i = at === -1 ? Math.min(react.length, html.length) : at;
      errors.push(`${code.file}: renders different markup than the HTML block at token ${i}\n    react: ${react.slice(Math.max(0, i - 1), i + 2).join(" ")}\n    html:  ${html.slice(Math.max(0, i - 1), i + 2).join(" ")}`);
    }
  }
  const markers = [...body.matchAll(/\bdata-example="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set<string>();
  for (const key of markers) {
    if (seen.has(key)) errors.push(`${where}: data-example="${key}" appears twice`);
    seen.add(key);
    if (!(key in page.examples)) errors.push(`${where}: data-example="${key}" has no entry in docs-src/react/${page.slug}/examples.tsx`);
  }
  for (const key of Object.keys(page.examples)) if (!seen.has(key)) errors.push(`docs-src/react/${page.slug}/examples.tsx: "${key}" has no data-example in ${where}`);
  return errors;
}

/** One example, server-rendered as the island root it hydrates into. */
export function renderIsland(key: string, node: Renderable): string {
  return stripPreloads(renderToString(createElement(Island, { node }), { identifierPrefix: `${key}-` }));
}

function attribute(attributes: string, name: string): string | undefined {
  return attributes.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
}

/**
 * highlight.js only recognizes JSX after `return (`, `=`, and the like, so
 * a snippet whose body is bare markup highlights its imports as tsx and
 * the markup as html (the HTML tab's colors). Function snippets stay tsx.
 */
function highlightJsx(display: string): string {
  const lines = display.split("\n");
  const start = lines.findIndex((line) => line.startsWith("<"));
  const preamble = lines.slice(0, Math.max(start, 0));
  if (start === -1 || !preamble.every((line) => !line.trim() || /^(import |\/\/)/.test(line))) return highlight(display, "tsx");
  const head = preamble.join("\n");
  return (head ? highlight(head, "tsx") + "\n" : "") + highlight(lines.slice(start).join("\n"), "html");
}

/** JSX | HTML for one code block. Plain m-tabs: without tabs.js, both show in order. */
function codeSwitch(block: Block, code: CodeExample, index: number): string {
  const label = attribute(block.preAttributes, "aria-label");
  const pre = block.preAttributes.replace(/\s*\bdata-code="[^"]*"/, "");
  return `<m-tabs class="code-switch" variant="underline" data-code-switch="${code.key}">
<nav aria-label="${label ? `${label}: syntax` : `Code example ${index + 1}: syntax`}"><button type="button">JSX</button><button type="button">HTML</button></nav>
<section><pre tabindex="0" aria-label="${label ? `${label}, JSX` : "JSX"}"><code class="hljs language-tsx">${highlightJsx(code.display)}</code></pre></section>
<section><pre${pre}><code class="hljs language-html">${highlight(decodeHTML(block.content), "html")}</code></pre></section>
</m-tabs>`;
}

/** A script block's React counterpart, in its place. */
function replacement(block: Block, code: CodeExample): string {
  const pre = block.preAttributes.replace(/\s*\bdata-code="[^"]*"/, "");
  return `<pre${pre}><code class="hljs language-tsx">${highlightJsx(code.display)}</code></pre>`;
}

/** The React edition of a page body (after indexPage): code switches, then islands last, so hydration sees React's exact output. */
export async function reactBody(page: ReactPage, body: string, editions: Editions): Promise<string> {
  const blocks = codeBlocks(body);
  const switches = new Map<string, string>();
  blocks.forEach((block, index) => {
    if (!block.key) return;
    const token = `<!--mica-code:${block.key}-->`;
    const code = page.code.get(block.key)!;
    switches.set(token, block.language === "html" ? codeSwitch(block, code, index) : replacement(block, code));
    body = body.replace(block.whole, token);
  });
  body = highlightCodeBlocks(body);
  for (const [token, html] of switches) body = body.replace(token, () => html);
  // Scripts that drive the HTML edition's examples; islands own that here.
  body = body.replace(/<script\b[^>]*\bdata-html-only\b[^>]*>[\s\S]*?<\/script>\s*/g, "");
  body = await rebaseDocument(body, `/docs/${page.slug}.html`, `/docs/react/${page.slug}.html`, editions);
  return await injectIslands(page, body);
}

async function injectIslands(page: ReactPage, body: string): Promise<string> {
  const islands = new HTMLRewriter().on("[data-example]", {
    element(element) {
      const key = element.getAttribute("data-example")!;
      element.setInnerContent(renderIsland(key, page.examples[key]), { html: true });
    },
  });
  return await islands.transform(new Response(body)).text();
}

/** An example app's markers: one island, its <body>. */
export function exampleErrors(page: ReactPage, source: string): string[] {
  const where = `${page.slug}.html`;
  const markers = [...source.matchAll(/<(\w+)[^>]*\bdata-example="([^"]+)"/g)];
  if (markers.length !== 1 || markers[0][1] !== "body") return [`${where}: needs exactly one marker, <body data-example="app">`];
  const key = markers[0][2];
  const errors: string[] = [];
  if (!(key in page.examples)) errors.push(`${where}: data-example="${key}" has no entry in docs-src/react/${page.slug}/examples.tsx`);
  for (const other of Object.keys(page.examples)) if (other !== key) errors.push(`docs-src/react/${page.slug}/examples.tsx: "${other}" has no data-example in ${where}`);
  if (page.code.size) errors.push(`docs-src/react/${page.slug}/code: example apps have no code switches`);
  return errors;
}

/** The React version of an example app's document. */
export async function reactExampleDocument(page: ReactPage, source: string, editions: Editions): Promise<string> {
  const name = page.slug.slice("examples/".length);
  const bodyAt = source.search(/<body\b/);
  // Module scripts are mica's modules or the app's own; body scripts drive
  // the HTML version. React loads the modules and owns the behavior here.
  let html = (source.slice(0, bodyAt) + source.slice(bodyAt).replace(/<script\b[^>]*>[\s\S]*?<\/script>\s*/g, ""))
    .replace(/<script\b[^>]*\btype="module"[^>]*>[\s\S]*?<\/script>\s*/g, "");
  html = await rebaseDocument(html, `/examples/${name}.html`, `/docs/react/examples/${name}.html`, editions);
  html = html.replace(/<body\b/, `<script type="module" src="../assets/examples/${name}.js"></script>\n$&`);
  return await injectIslands(page, html);
}

/** Client bundles: one entry per page with examples, hydrating its islands. */
export async function bundleReactClient(slugs: string[]): Promise<Map<string, Uint8Array>> {
  const out = new Map<string, Uint8Array>();
  if (!slugs.length) return out;
  const tmp = mkdtempSync(join(tmpdir(), "mica-docs-react-"));
  const entries = slugs.map((slug) => {
    const file = join(tmp, `${slug}.tsx`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      `import examples from ${JSON.stringify(join(REACT_SOURCE, slug, "examples.tsx"))};\n` +
        `import { hydrateIslands } from ${JSON.stringify(join(REACT_SOURCE, "client.tsx"))};\n` +
        "hydrateIslands(examples);\n",
    );
    return file;
  });
  const result = await Bun.build({
    entrypoints: entries,
    splitting: true,
    format: "esm",
    target: "browser",
    minify: true,
    root: tmp,
    naming: { entry: "[dir]/[name].[ext]", chunk: "chunk-[hash].[ext]", asset: "[name]-[hash].[ext]" },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  if (!result.success) throw new Error(`React docs bundle failed:\n${result.logs.join("\n")}`);
  for (const output of result.outputs) {
    // Entries in two directories name root-level outputs "././x.js".
    out.set(posix.join("docs/react/assets", output.path), new Uint8Array(await output.arrayBuffer()));
  }
  return out;
}
