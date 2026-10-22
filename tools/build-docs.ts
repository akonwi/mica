#!/usr/bin/env bun

import { highlightCodeBlocks } from "./docs-highlight";
import { bundleReactClient, exampleErrors, loadReactPage, pageErrors, reactBody, reactExampleDocument, reactExampleNames, reactSlugs, type Editions, type ReactPage } from "./docs-react";
import { indexPage, type SearchEntry } from "./docs-search-index";
import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

type Level = "css" | "native" | "js";
type Page = {
  group: string;
  slug: string;
  title: string;
  lead: string;
  level?: Level;
  scripts?: string[];
  siteStyles?: string[];
  siteScripts?: string[];
  wide?: boolean;
};
type Manifest = { groups: string[]; pages: Page[] };

const ROOT = dirname(import.meta.dir);
const SOURCE = join(ROOT, "docs-src");
const manifest = await Bun.file(join(SOURCE, "pages.json")).json() as Manifest;
const shell = await Bun.file(join(SOURCE, "shell.html")).text();
const LEVEL_LABEL: Record<Level, string> = {
  css: "CSS-only",
  native: "native behavior",
  js: "JS-enhanced",
};
const searchEntries: SearchEntry[] = [];
const DOCS_URL = "https://akonwi.io/mica/";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// Where a page is written: the site root (index), docs/, or docs/react/.
type From = "root" | "docs" | "react";
type Edition = "html" | "react";
const reactPages = new Map<string, ReactPage>();
for (const slug of reactSlugs()) {
  if (!manifest.pages.some((page) => page.slug === slug)) throw new Error(`docs-src/react/${slug}: no page "${slug}" in pages.json`);
  reactPages.set(slug, await loadReactPage(slug));
}
const reactExamples = new Map<string, ReactPage>();
for (const name of reactExampleNames()) {
  if (!existsSync(join(ROOT, "examples", `${name}.html`))) throw new Error(`docs-src/react/examples/${name}: no examples/${name}.html`);
  reactExamples.set(name, await loadReactPage(`examples/${name}`));
}
const editions: Editions = { pages: new Set(reactPages.keys()), examples: new Set(reactExamples.keys()) };

const fromOf = (slug: string, edition: Edition): From => (slug === "index" ? "root" : edition === "react" ? "react" : "docs");

/** Link to a page; in the React edition, to its React version when there is one. */
function hrefFor(slug: string, from: From, edition: Edition = "html"): string {
  const up = { root: "", docs: "../", react: "../../" }[from];
  if (slug === "index") return `${up}index.html`;
  if (edition === "react" && reactPages.has(slug)) return { root: "docs/react/", docs: "react/", react: "" }[from] + `${slug}.html`;
  return { root: "docs/", docs: "", react: "../" }[from] + `${slug}.html`;
}

/** HTML | React links for pages with both editions. */
function editionHtml(slug: string, edition: Edition): string {
  if (!reactPages.has(slug)) return "";
  const from = fromOf(slug, edition);
  const link = (target: Edition, label: string) =>
    target === edition
      ? `<a href="${slug}.html" aria-current="page">${label}</a>`
      : `<a href="${hrefFor(slug, from, target)}">${label}</a>`;
  return `\n              <nav class="edition-switch" aria-label="Edition">${link("html", "HTML")}${link("react", "React")}</nav>`;
}

function navHtml(current: string, from: From, edition: Edition): string {
  const parts: string[] = [];
  for (const group of manifest.groups) {
    parts.push(`<section><h2>${escapeHtml(group)}</h2>`);
    for (const page of manifest.pages.filter((candidate) => candidate.group === group)) {
      const currentAttribute = page.slug === current ? ' aria-current="page"' : "";
      parts.push(
        `<a data-sidebar-item href="${hrefFor(page.slug, from, edition)}"${currentAttribute}>${escapeHtml(page.title)}</a>`,
      );
    }
    if (group === "Start") {
      parts.push(`<a data-sidebar-item href="${{ root: "", docs: "../", react: "../../" }[from]}llms.txt">llms.txt</a>`);
    }
    parts.push("</section>");
  }
  return parts.join("\n      ");
}

function pagerHtml(index: number, from: From, edition: Edition): string {
  const page = manifest.pages[index];
  if (page.slug === "index") return "";
  const previous = manifest.pages[index - 1];
  const next = manifest.pages[index + 1];
  const previousLink = previous
    ? `<a href="${hrefFor(previous.slug, from, edition)}">&larr; ${escapeHtml(previous.title)}</a>`
    : "<span></span>";
  const nextLink = next
    ? `<a href="${hrefFor(next.slug, from, edition)}">${escapeHtml(next.title)} &rarr;</a>`
    : "<span></span>";
  return `\n          <m-hstack justify="between" class="pager">${previousLink}${nextLink}</m-hstack>`;
}

const reactErrors: string[] = [];

async function pageHtml(page: Page, index: number, edition: Edition = "html"): Promise<string> {
  const from = fromOf(page.slug, edition);
  const root = { root: "", docs: "../", react: "../../" }[from]; // to the package root
  const site = { root: "docs/", docs: "", react: "../" }[from]; // to docs/
  const source = (await Bun.file(join(SOURCE, "pages", `${page.slug}.html`)).text()).trim();
  const indexed = indexPage(source, page);
  let body: string;
  let scripts: string[];
  if (edition === "react") {
    const react = reactPages.get(page.slug)!;
    reactErrors.push(...pageErrors(react, source, editions));
    body = await reactBody(react, indexed.html, editions);
    // The examples' modules load through the React components; the shell
    // needs sidebar.js, and the JSX | HTML switches need tabs.js.
    scripts = [`${root}sidebar.js`, `${root}tabs.js`, `${site}code-switch.js`, ...(react.hasExamples ? [`assets/${page.slug}.js`] : [])];
  } else {
    body = highlightCodeBlocks(indexed.html);
    searchEntries.push(...indexed.entries);
    scripts = [...new Set(["sidebar.js", ...(page.scripts ?? [])])].map((script) => `${root}${script}`);
  }
  const replacements: Record<string, string> = {
    DOCUMENT_TITLE: escapeHtml(from === "root" ? "mica" : `${page.title}${edition === "react" ? " (React)" : ""} — mica`),
    MICA_CSS: `${root}mica.css`,
    SEARCH_JS: `${site}search.js`,
    APPEARANCE_JS: `${site}appearance.js`,
    SITE_CSS: `${site}site.css`,
    SCRIPTS: scripts.map((script) => `  <script type="module" src="${script}"></script>`).join("\n"),
    CONTENT_WIDTH: page.wide ? "92rem" : "62rem",
    PAGE_ASSETS: [
      ...(page.siteStyles ?? []).map(file => `  <link rel="stylesheet" href="${site}${file}" />`),
      // Site scripts drive the HTML edition's examples (field-examples.js);
      // in the React edition the islands do, so they'd only double up.
      ...(edition === "html" ? page.siteScripts ?? [] : []).map(file => `  <script type="module" src="${site}${file}"></script>`),
    ].join("\n"),
    HOME_HREF: hrefFor("index", from),
    NAV: navHtml(page.slug, from, edition),
    PAGE_TITLE: escapeHtml(page.title),
    LEAD: escapeHtml(page.lead),
    EDITION: editionHtml(page.slug, edition),
    BODY: `\n${body}\n`,
    PAGER: pagerHtml(index, from, edition),
  };
  let html = shell;
  for (const [name, value] of Object.entries(replacements)) {
    html = html.replaceAll(`{{${name}}}`, value);
  }
  const unresolved = html.match(/{{[A-Z_]+}}/g);
  if (unresolved) throw new Error(`${page.slug}: unresolved ${unresolved.join(", ")}`);
  return html;
}

function llmsTxt(): string {
  const lines = [
    "# mica",
    "",
    "This is the documentation for the `@akonwi/mica` package, a CSS-first",
    "component library built from custom elements, native HTML, and small",
    "optional ES modules. It has no shared runtime and requires no consumer",
    "build step.",
    "",
    "Import `@akonwi/mica/mica.css`, then import only the enhancement modules",
    "used by the page. Follow documented element names, attributes, classes,",
    "and markup anatomy exactly; optional modules enhance working markup and",
    "never render it.",
    "",
  ];
  for (const group of manifest.groups) {
    lines.push(`## ${group === "Start" ? "Overview" : group}`, "");
    for (const page of manifest.pages.filter((candidate) => candidate.group === group)) {
      const href = page.slug === "index" ? DOCS_URL : `${DOCS_URL}docs/${page.slug}.html`;
      const level = page.level ? ` (${LEVEL_LABEL[page.level]})` : "";
      lines.push(`- [${page.title}](${href}): ${page.lead}${level}`);
    }
    lines.push("");
  }
  lines.push(
    "## Additional reference",
    "",
    `- [Kitchen-sink demo](${DOCS_URL}demo.html): Every component and representative state on one page.`,
    "- [Package README](https://github.com/akonwi/mica#readme): Installation, distribution options, progressive-enhancement model, and browser support.",
    "",
  );
  return lines.join("\n");
}

const outputs = new Map<string, string | Uint8Array>();
for (const [index, page] of manifest.pages.entries()) {
  const output = page.slug === "index" ? "index.html" : `docs/${page.slug}.html`;
  if (outputs.has(output)) throw new Error(`duplicate output: ${output}`);
  outputs.set(output, await pageHtml(page, index));
  if (reactPages.has(page.slug)) outputs.set(`docs/react/${page.slug}.html`, await pageHtml(page, index, "react"));
}
for (const [name, page] of reactExamples) {
  const source = await Bun.file(join(ROOT, "examples", `${name}.html`)).text();
  reactErrors.push(...exampleErrors(page, source));
  outputs.set(`docs/react/examples/${name}.html`, await reactExampleDocument(page, source, editions));
}
if (reactErrors.length) {
  console.error(`React docs: ${reactErrors.length} problem(s)\n  ${reactErrors.join("\n  ")}`);
  process.exit(1);
}
const reactAssets = await bundleReactClient([...reactPages.values(), ...reactExamples.values()].filter((page) => page.hasExamples).map((page) => page.slug));
for (const [path, content] of reactAssets) outputs.set(path, content);
outputs.set("docs/site.css", await Bun.file(join(SOURCE, "site.css")).text());
outputs.set("docs/field-examples.js", await Bun.file(join(SOURCE, "field-examples.js")).text());
outputs.set("docs/appearance.js", await Bun.file(join(SOURCE, "appearance.js")).text());
outputs.set("docs/code-switch.js", await Bun.file(join(SOURCE, "code-switch.js")).text());
const themeAssets = ["theme-builder.css", "theme-builder.js", "theme-preview.html", "recipe-overview.html", "recipe-projects.html", "recipe-settings.html", "recipe-detail.html"];
for (const asset of themeAssets) {
  outputs.set(`docs/${asset}`, await Bun.file(join(SOURCE, asset)).text());
}
outputs.set("docs/search.js", await Bun.file(join(SOURCE, "search.js")).text());
outputs.set("docs/search-index.json", JSON.stringify(searchEntries) + "\n");
outputs.set("llms.txt", llmsTxt());

const checkOnly = process.argv.includes("--check");
const docsDirectory = join(ROOT, "docs");
if (!checkOnly) await mkdir(docsDirectory, { recursive: true });

const expectedDocs = new Set(
  manifest.pages.filter((page) => page.slug !== "index").map((page) => `${page.slug}.html`).concat(themeAssets.filter(asset => asset.endsWith(".html"))),
);
const staleDocs = [...new Bun.Glob("*.html").scanSync(docsDirectory)]
  .filter((file) => !expectedDocs.has(file));
// The React edition is wholly generated: anything there not built now is stale.
staleDocs.push(...[...new Bun.Glob("react/**/*").scanSync(docsDirectory)].filter((file) => !outputs.has(`docs/${file}`)));
if (staleDocs.length > 0) {
  if (checkOnly) {
    throw new Error(`generated docs not in manifest: ${staleDocs.join(", ")}`);
  }
  for (const file of staleDocs) {
    await rm(join(docsDirectory, file));
    console.log(`removed docs/${file}`);
  }
}

if (checkOnly) {
  const stale: string[] = [];
  for (const [path, content] of outputs) {
    const file = Bun.file(join(ROOT, path));
    const current = (await file.exists()) ? new Uint8Array(await file.arrayBuffer()) : null;
    const expected = typeof content === "string" ? new TextEncoder().encode(content) : content;
    if (!current || !Bun.deepEquals(current, expected)) stale.push(path);
  }
  if (stale.length > 0) {
    for (const path of stale) console.error(`stale: ${path}`);
    console.error("run: bun run docs:build");
    process.exit(1);
  }
  console.log(`ok: ${outputs.size} static documentation files are current`);
} else {
  for (const [path, content] of outputs) {
    await Bun.write(join(ROOT, path), content);
    if (!path.startsWith("docs/react/assets/")) console.log(`wrote ${relative(ROOT, join(ROOT, path))}`);
  }
}
