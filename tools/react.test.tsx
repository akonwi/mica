// React layer tests (bun test). Three guarantees:
//   1. vocabulary — internal/vocab.ts equals mica.css's attribute
//      selectors, in both directions. Component props derive from vocab.ts
//      (VocabProps), and react-fixtures/types.tsx asserts at the type level
//      that types/react.d.ts declares exactly the vocab — so the CSS, the
//      React props, and the JSX typings can't drift apart;
//   2. docs parity — React trees render the exact markup the docs teach,
//      compared structurally (attribute order and whitespace ignored);
//   3. packaging — sources typecheck (incl. negative type fixtures), the
//      build emits, and "use client" lands only where it should.
import { describe, expect, test } from "bun:test";
import { decodeHTML } from "entities";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { normalize, type Drop } from "./markup-parity.js";
import { buttonVocab, documentedDefaults, vocab } from "../react-src/internal/vocab.js";
import * as M from "../react-src/index.js";
// Resolves "@akonwi/mica/react" to the source (docs-src/react/tsconfig.json paths).
import { Welcome } from "../docs-src/react/_guide/first-component.js";

const root = resolve(import.meta.dir, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

// --- 1. vocabulary ---------------------------------------------------

type CssVocab = Map<string, Map<string, Set<string> | "presence">>;

/** Index of the paren closing the one at `open`. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) return i;
  }
  throw new Error(`unbalanced selector: ${s}`);
}

/** Split at depth-0 occurrences of `sep` (a regex matching one char run). */
function splitTop(s: string, sep: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0, bracket = false, cur = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "[") bracket = true;
    else if (ch === "]") bracket = false;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (!depth && !bracket && sep.test(ch)) {
      if (cur.trim()) parts.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/**
 * One selector → plain complex selectors. `:has()`/`:not()` arguments
 * describe *other* elements, so they're dropped; `:where()`/`:is()` are
 * unwrapped (a list argument fans out into several selectors).
 */
function flatten(selector: string): string[] {
  for (const fn of [":has(", ":not("]) {
    let i: number;
    while ((i = selector.indexOf(fn)) !== -1) selector = selector.slice(0, i) + selector.slice(closing(selector, i + fn.length - 1) + 1);
  }
  const m = /:(?:where|is)\(/.exec(selector);
  if (!m) return [selector];
  const open = m.index + m[0].length - 1;
  const close = closing(selector, open);
  const before = selector.slice(0, m.index), after = selector.slice(close + 1);
  return splitTop(selector.slice(open + 1, close), /,/).flatMap((arg) => flatten(before + arg + after));
}

const TAG = /(?<![\w-])m-[a-z0-9-]+/g;
const ATTR = /\[\s*([\w-]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]+))\s*)?\]/g;
const IGNORED = /^(data-|aria-)|^(hidden|popover|role|style|type|open|disabled|selected|dir)$/;

/** Attribute selectors that target m-* elements, resolving nested `&`. */
function cssVocabulary(css: string): { vocab: CssVocab; seen: Set<string> } {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: CssVocab = new Map();
  const seen = new Set<string>();
  const stack: string[][] = []; // subject tags of each open rule
  let buf = "";
  const record = (tag: string, name: string, value: string | undefined) => {
    const attrs = out.get(tag) ?? out.set(tag, new Map()).get(tag)!;
    if (value === undefined) {
      if (!attrs.has(name)) attrs.set(name, "presence");
    } else {
      const prev = attrs.get(name);
      attrs.set(name, (prev instanceof Set ? prev : new Set<string>()).add(value));
    }
  };
  for (const ch of css) {
    if (ch === "{") {
      const selector = buf.trim();
      buf = "";
      const parent = stack.at(-1) ?? [];
      const subjects = new Set<string>();
      if (!selector.startsWith("@")) {
        for (const complex of splitTop(selector, /,/).flatMap(flatten)) {
          const compounds = splitTop(complex.replace(/\s*([>+~])\s*/g, " $1 "), /[\s>+~]/);
          compounds.forEach((compound, i) => {
            const tags = [...compound.matchAll(TAG)].map((t) => t[0]);
            tags.forEach((t) => seen.add(t));
            const owners = tags.length ? tags : compound.startsWith("&") ? parent : [];
            if (i === compounds.length - 1) owners.forEach((t) => subjects.add(t));
            for (const [raw, name, op, dq, sq, bare] of compound.matchAll(ATTR)) {
              if (!owners.length || IGNORED.test(name)) continue;
              if (op && op !== "=") throw new Error(`unhandled attribute operator ${raw} on ${owners.join(", ")} in "${selector}" — teach cssVocabulary() this form`);
              for (const t of owners) record(t, name, op ? (dq ?? sq ?? bare) : undefined);
            }
          });
        }
      }
      stack.push(selector.startsWith("@") ? parent : [...subjects]);
    } else if (ch === "}") {
      stack.pop();
      buf = "";
    } else if (ch === ";") buf = "";
    else buf += ch;
  }
  return { vocab: out, seen };
}

test("vocabulary parser handles the selector forms mica.css uses", () => {
  const { vocab: v } = cssVocabulary(`
    @layer x { :is(m-a, m-b) { &[gap="sm"] { } } }
    m-c { &:where([variant='x']) { } & > :where(nav[role="tab"]) { &[ignored] { } } }
    :where(m-d)[wide] { } m-e:is([k=v]) { } .custom-f[nope] { }
    :where(m-g:has(> [inner])) { } :where(m-h > [sel]) { }
  `);
  const plain = Object.fromEntries([...v].map(([t, a]) => [t, Object.fromEntries([...a].map(([k, x]) => [k, x === "presence" ? x : [...x]]))]));
  expect(plain).toEqual({
    "m-a": { gap: ["sm"] }, "m-b": { gap: ["sm"] }, "m-c": { variant: ["x"] },
    "m-d": { wide: "presence" }, "m-e": { k: ["v"] },
  });
  expect(() => cssVocabulary("m-x[a^=\"b\"] { }")).toThrow();
});

describe("vocabulary matches mica.css", () => {
  const { vocab: css, seen } = cssVocabulary(read("mica.css"));
  for (const [tag, attrs] of Object.entries(vocab)) {
    test(tag, () => {
      expect(seen.has(tag), `${tag} not styled at all`).toBe(true);
      const styled = css.get(tag) ?? new Map();
      const react = attrs as Record<string, unknown>;
      // Every styled attribute is reachable from React…
      for (const [name, values] of styled) {
        expect(react, `${tag}[${name}] styled but missing from vocab`).toHaveProperty([name]);
        const ours = react[name];
        if (values === "presence") {
          expect(ours === true || ours === String, `${tag}[${name}] is presence-only`).toBe(true);
        } else {
          expect(Array.isArray(ours), `${tag}[${name}] has values`).toBe(true);
          const defaults = documentedDefaults[tag as keyof typeof vocab]?.[name] ?? [];
          expect([...(ours as string[])].sort()).toEqual([...values, ...defaults].sort());
        }
      }
      // …and React accepts nothing the CSS ignores.
      for (const name of Object.keys(react)) {
        expect(styled.has(name), `${tag}[${name}] in vocab but not styled`).toBe(true);
      }
    });
  }
});

test("button variants and sizes match mica.css", () => {
  const css = read("mica.css");
  for (const [attr, values] of Object.entries(buttonVocab)) {
    const styled = new Set([...css.matchAll(new RegExp(`\\[${attr}="([^"]+)"\\]`, "g"))].map((m) => m[1]));
    expect([...(values as readonly string[])].sort(), attr).toEqual([...styled].sort());
  }
});

// --- 2. docs parity --------------------------------------------------

function docsBlock(page: string, which: number | string): string {
  const html = read(`docs-src/pages/${page}.html`);
  const blocks = [...html.matchAll(/<pre([^>]*)><code(?: class="[^"]*")?>([\s\S]*?)<\/code><\/pre>/g)];
  const found =
    typeof which === "number"
      ? blocks[which]
      : blocks.find((m) => m[1].includes(`aria-label="${which}"`));
  if (!found) throw new Error(`no docs block ${page}:${which}`);
  return decodeHTML(found[2]);
}

/**
 * `dropFromReact`: attributes the React component adds on purpose that the
 * docs block omits — exact pairs, whole attributes by name (generated
 * ids), or type="button" on invoker buttons only. Each needs a reason at
 * the call site.
 */
const parity = (page: string, which: number | string, tree: ReactNode, dropFromReact: Drop = {}) =>
  test(`${page}: ${which}`, () => {
    // React 19 hoists a preload <link> for every <img>; that's React's, not ours.
    const rendered = renderToStaticMarkup(tree).replace(/<link rel="preload"[^>]*\/>/g, "");
    // Drops apply to both sides; React output just never has the docs-only ones.
    // data-m-pending is the hydration gate: present only in server output,
    // removed by React right after hydrating (asserted separately below).
    const drop = { ...dropFromReact, pairs: [...(dropFromReact.pairs ?? []), 'data-m-pending=""'] };
    expect(normalize(rendered, drop)).toEqual(normalize(docsBlock(page, which), drop));
  });

const Check = () => (
  <svg data-callout-icon="" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="m5 12 4 4L19 6" />
  </svg>
);
const Close = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

describe("renders the documented markup", () => {
  parity("vstack", 0, <M.VStack gap="sm"><div>one</div><div>two</div></M.VStack>);
  parity("hstack", 0, <><M.HStack gap="sm">…</M.HStack><M.HStack gap="sm" wrap>…</M.HStack></>);
  parity("grid", 0, <M.Grid gap="md" min="sm">…</M.Grid>);
  parity("sidecar", 0, <M.Sidecar><nav>…</nav><main>…</main></M.Sidecar>);
  parity("badge", 0, (
    <>
      <M.Badge>Starter</M.Badge>
      <M.Badge variant="warning">Delayed</M.Badge>
      <M.Badge count>8</M.Badge>
    </>
  ));
  parity("avatar", 0, (
    <>
      <M.Avatar role="img" aria-label="Akonwi Ngoh">AN</M.Avatar>
      <M.Avatar><img src="akonwi.jpg" alt="Akonwi Ngoh" /></M.Avatar>
      <M.Avatar role="img" blobatar="akonwi" aria-label="Akonwi Ngoh">AN</M.Avatar>
    </>
  ));
  parity("skeleton", 0, (
    <>
      <span id="profile-loading" role="status" data-visually-hidden="">Loading profile</span>
      <div aria-busy="true" aria-describedby="profile-loading">
        <M.VStack gap="xs" aria-hidden="true">
          <M.Skeleton style={{ "--skeleton-width": "62%" }} />
          <M.Skeleton />
          <M.Skeleton style={{ "--skeleton-width": "42%" }} />
        </M.VStack>
      </div>
    </>
  ));
  parity("card", "Card anatomy", (
    <M.Card>
      <M.CardHeader>
        <div><h3>Match observations</h3><p>Private notes</p></div>
        <button type="button">Add note</button>
      </M.CardHeader>
      <M.CardBody divider><p>Your observations…</p></M.CardBody>
      <M.CardFooter divider>
        <p>Only visible to you</p>
        <a href="/notes">View all notes</a>
      </M.CardFooter>
    </M.Card>
  ));
  parity("card", "Flush list composition", (
    <M.Card>
      <M.CardHeader><h3>My notes</h3></M.CardHeader>
      <M.CardBody flush divider>
        <M.List ordered>
          <li><M.ListBody><p>First observation…</p></M.ListBody></li>
          <li><M.ListBody><p>Second observation…</p></M.ListBody></li>
        </M.List>
      </M.CardBody>
    </M.Card>
  ));
  parity("callout", "Callout markup", (
    <M.Callout variant="warning">
      <M.CalloutBody>
        <M.CalloutTitle as="h3">Your trial ends in 3 days</M.CalloutTitle>
        <p>Choose a plan to keep your projects available.</p>
        <M.CalloutActions><a href="/billing">View plans</a></M.CalloutActions>
      </M.CalloutBody>
    </M.Callout>
  ));
  parity("callout", "Authored icon and dismiss button", (
    <M.Callout id="confirmation" variant="success">
      <Check />
      <M.CalloutBody><p>Your domain is verified and ready to use.</p></M.CalloutBody>
      <M.CalloutDismiss aria-label="Dismiss domain confirmation"><Close /></M.CalloutDismiss>
    </M.Callout>
  ));
  // The React guide's first component renders the markup the guide shows.
  parity("react", "Rendered markup", <Welcome />);
  // Every guide snippet on the page is its file in docs-src/react/_guide/,
  // which is typechecked against the installed package (packaging, below).
  test("react: guide snippets are their files", () => {
    const page = read("docs-src/pages/react.html");
    const blocks = [...page.matchAll(/<pre[^>]*data-guide="([^"]+)"[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/g)];
    const files = [...new Bun.Glob("*.tsx").scanSync(join(root, "docs-src/react/_guide"))].map((f) => f.replace(/\.tsx$/, "")).sort();
    expect(blocks.map((m) => m[1]).sort()).toEqual(files);
    for (const [, name, code] of blocks) expect(decodeHTML(code)).toBe(read(`docs-src/react/_guide/${name}.tsx`).trimEnd());
  });
  parity("list", "Rows without a body", (
    <M.List>
      <li>Renew the domain before March 3.</li>
      <li>
        Rotate the staging API keys <M.ListTrailing as="time" dateTime="2026-03-03">Mar 3</M.ListTrailing>
      </li>
    </M.List>
  ));
  parity("list", "List markup", (
    <M.List ordered>
      <li>
        <M.ListBody>
          <p>The midfield stayed compact after the break.</p>
          <M.ListMeta>
            <time dateTime="2026-09-06T16:42:00">Today, 4:42 PM</time>
            <M.ListActions>
              <button type="button" aria-label="Edit note from 4:42 PM">Edit</button>
            </M.ListActions>
          </M.ListMeta>
        </M.ListBody>
      </li>
    </M.List>
  ));
});

// Invoker buttons get type="button" from React: a commandfor/popovertarget
// button inside a form would otherwise submit it.
const INVOKER_TYPE: Drop = { invokerType: true };

describe("renders the documented markup — native behavior", () => {
  parity("button", 0, (
    <>
      <M.Button variant="primary">Submit</M.Button>
      <M.Button as="a" href="/docs">A link dressed as a button</M.Button>
    </>
  ));
  parity("checkbox", 0, <label><M.Checkbox defaultChecked /> Remember me</label>);
  parity("switch", 0, <label><M.Switch defaultChecked /> Notifications</label>);
  parity("segmented", 0, (
    <fieldset>
      <legend>View</legend>
      <M.Segmented name="view" defaultValue="list">
        <M.SegmentedOption value="list">List</M.SegmentedOption>
        <M.SegmentedOption value="grid">Grid</M.SegmentedOption>
      </M.Segmented>
    </fieldset>
  ));
  parity("stepper", 0, (
    <M.Stepper aria-label="Choose date">
      <M.StepperPrevious aria-label="Previous day">←</M.StepperPrevious>
      <time dateTime="2026-08-21">Friday, August 21</time>
      <M.StepperNext aria-label="Next day">→</M.StepperNext>
      <M.StepperReset>Today</M.StepperReset>
    </M.Stepper>
  ));
  parity("field", 0, (
    <M.Field>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" required />
      <M.FieldError match="value-missing">Email is required.</M.FieldError>
      <M.FieldError match="type-mismatch">Not a valid email.</M.FieldError>
      <M.FieldError />
    </M.Field>
  ));
  parity("dialog", 0, (
    <M.Dialog id="confirm">
      <M.DialogTrigger>Open</M.DialogTrigger>
      <M.DialogContent>
        <M.DialogDismiss aria-label="Close">✕</M.DialogDismiss>
        <header>
          <h2>Are you sure?</h2>
          <p>This cannot be undone.</p>
        </header>
        <p>Any body content.</p>
        <footer>
          <form method="dialog">
            <button>Cancel</button>
            <M.Button variant="primary" value="ok">Confirm</M.Button>
          </form>
        </footer>
      </M.DialogContent>
    </M.Dialog>
  ), INVOKER_TYPE);
  parity("popover", 0, (
    <>
      <M.Popover id="menu">
        <M.PopoverTrigger>Menu</M.PopoverTrigger>
        <M.PopoverMenu>
          <M.PopoverClose>Edit</M.PopoverClose>
          <M.PopoverClose>Duplicate</M.PopoverClose>
          <hr />
          <M.PopoverClose data-variant="danger">Delete</M.PopoverClose>
        </M.PopoverMenu>
      </M.Popover>
      <button data-tip="Saved" aria-label="Saved">Hover me</button>
    </>
  ), INVOKER_TYPE);
  parity("accordion", 0, (
    <M.Accordion name="faq">
      <M.AccordionItem>
        <M.AccordionSummary>Is it accessible?</M.AccordionSummary>
        <p>Yes.</p>
      </M.AccordionItem>
      <M.AccordionItem>
        <M.AccordionSummary>Is it styled?</M.AccordionSummary>
        <p>Also yes.</p>
      </M.AccordionItem>
    </M.Accordion>
  ));
});

describe("renders the documented markup — collection recipes", () => {
  parity("data-table", "Collection markup", (
    <M.DataTable aria-labelledby="projects-title">
      <M.TableHeading>
        <div><h2 id="projects-title">Projects</h2><p>Keep the work in motion.</p></div>
        <a href="/projects/new">New project</a>
      </M.TableHeading>
      <M.TableScroll style={{ "--table-min-width": "36rem" }}>
        <M.TableRegion aria-label="Projects table">
          <M.Table>
            <caption data-visually-hidden="">Projects and their owners</caption>
            <thead><tr><th scope="col">Project</th><th scope="col">Owner</th></tr></thead>
            <tbody><tr><td><a href="/projects/website">Website refresh</a></td><td>Alex Morgan</td></tr></tbody>
          </M.Table>
        </M.TableRegion>
      </M.TableScroll>
    </M.DataTable>
  ));
  parity("data-table", "Selection toolbar markup", (
    <M.TableToolbar>
      <M.TableFilters action="/projects" method="get">
        <M.TableSearch>Search projects <input type="search" name="q" /></M.TableSearch>
        <button>Search</button>
      </M.TableFilters>
      <M.TableSelection aria-label="Selected project actions" hidden>
        <strong role="status">2 selected on this page</strong>
        <button type="button">Archive</button>
        <M.TableClear>Clear selection</M.TableClear>
      </M.TableSelection>
    </M.TableToolbar>
  ));
  parity("pagination", "Pagination markup", (
    <M.TableFooter>
      <M.PageMeta>
        <span role="status" aria-atomic="true">1–10 of 54</span>
        <M.PageSize>Rows per page <select name="size" defaultValue="10"><option>10</option><option>20</option></select></M.PageSize>
      </M.PageMeta>
      <M.Pagination aria-label="Project pages">
        <span aria-disabled="true">← Previous</span>
        <M.PageStatus>Page 1 of 6</M.PageStatus>
        <M.PageNumber href="?page=1" aria-current="page" aria-label="Page 1">1</M.PageNumber>
        <M.PageNumber href="?page=2" aria-label="Page 2">2</M.PageNumber>
        <M.PageEllipsis>…</M.PageEllipsis>
        <M.PageNumber href="?page=6" aria-label="Page 6">6</M.PageNumber>
        <a href="?page=2" aria-label="Next page">Next →</a>
      </M.Pagination>
    </M.TableFooter>
  ));
  parity("bottom-navigation", "Bottom navigation markup", (
    <M.BottomNav aria-label="Primary">
      <a href="/home">Home</a>
      <a href="/projects" aria-current="page">Projects</a>
      <a href="/inbox">Inbox</a>
      <a href="/settings">Settings</a>
    </M.BottomNav>
  ));
  parity("stat-grid", 0, (
    <M.StatGrid>
      <M.Stat>
        <dt>Appearances</dt>
        <dd>
          <data value="17">17</data>
          <small>Season total</small>
        </dd>
      </M.Stat>
    </M.StatGrid>
  ));
});

describe("hydration gate", () => {
  // Server output marks exactly the hosts of modules that change markup
  // React hydrates (combobox, command, menu, tabs, sidebar, header); each
  // module waits while the attribute is present. A client-only render
  // never has it (tools/react-browser-check.tsx checks removal).
  test("server output marks the enhanced hosts, and only them", () => {
    const html = renderToStaticMarkup(
      <>
        <M.Tabs defaultValue="a"><M.TabsList aria-label="t"><M.Tab value="a">A</M.Tab></M.TabsList><M.TabsPanel value="a">a</M.TabsPanel></M.Tabs>
        <M.Popover><M.PopoverTrigger>Open</M.PopoverTrigger><M.Menu><button>Act</button></M.Menu></M.Popover>
        <M.Popover><M.PopoverTrigger>Open</M.PopoverTrigger><M.PopoverContent>Plain</M.PopoverContent></M.Popover>
        <M.CommandPalette><M.CommandList /></M.CommandPalette>
        <M.Combobox><M.ComboboxInput aria-label="c" /><M.ComboboxOptions /></M.Combobox>
        <M.Header><M.HeaderNav aria-label="n" /><M.HeaderMenuButton>Menu</M.HeaderMenuButton></M.Header>
        <M.SidebarLayout sidebarId="s"><M.Sidebar dialogLabel="d" /><M.SidebarMain /></M.SidebarLayout>
      </>,
    );
    const marked = [...html.matchAll(/<([a-z-]+)(?=[^>]*\sdata-m-pending="")/g)].map((m) => m[1]);
    expect(marked.sort()).toEqual(["m-combobox", "m-command-palette", "m-header", "m-menu", "m-sidebar-layout", "m-tabs"]);
  });
});

describe("renders the documented markup — JS-enhanced", () => {
  // Tabs pair by value through generated ids and aria-controls (the docs'
  // documented alternative to positional pairing); tab buttons get
  // type="button" so they never submit. The initial tab is selected through
  // the element, not the `selected` attribute (React can't write it on a
  // button), so the docs' authored `selected` is excluded.
  parity("tabs", 0, (
    <M.Tabs variant="underline" defaultValue="attacking">
      <M.TabsList aria-label="Leader category">
        <M.Tab value="overall">Overall</M.Tab>
        <M.Tab value="attacking">Attacking</M.Tab>
      </M.TabsList>
      <M.TabsPanel value="overall">…overall panel…</M.TabsPanel>
      <M.TabsPanel value="attacking">…attacking panel…</M.TabsPanel>
    </M.Tabs>
  ), { names: ["id", "aria-controls"], pairs: ['type="button"', 'selected=""'] });
  parity("menu", 0, (
    <M.Popover id="actions">
      <M.PopoverTrigger>More</M.PopoverTrigger>
      <M.Menu align="end" aria-label="File actions">
        <button type="button">Open file</button>
        <M.Popover id="people">
          <M.PopoverTrigger>
            <span>Reassign</span><span aria-hidden="true">›</span>
          </M.PopoverTrigger>
          <M.Menu aria-label="Reassign to">
            <M.MenuBack>← Back</M.MenuBack>
            <button type="button">Alex Morgan</button>
          </M.Menu>
        </M.Popover>
        <hr />
        <button disabled>Download original</button>
      </M.Menu>
    </M.Popover>
  ), { invokerType: true, pairs: ['type="button"'] }); // MenuBack also defaults to type="button"
  parity("command", 0, (
    <M.CommandPalette>
      <header>
        <M.CommandInput aria-label="Find a command" />
      </header>
      <M.CommandList dividers aria-label="Commands">
        <M.CommandGroup>
          <h3>Workspace</h3>
          <M.CommandItem keywords="add new">
            <span>Create project<small>Start something new.</small></span>
          </M.CommandItem>
          <M.CommandItem as="a" href="/settings"><span>Settings</span></M.CommandItem>
        </M.CommandGroup>
      </M.CommandList>
      <M.CommandEmpty>No matching commands.</M.CommandEmpty>
    </M.CommandPalette>
  ));
  // The input/datalist pairing uses a generated id.
  parity("combobox", 0, (
    <M.Combobox>
      <M.ComboboxInput placeholder="Language…" />
      <M.ComboboxOptions>
        <option>Ard</option>
        <option>Go</option>
      </M.ComboboxOptions>
    </M.Combobox>
  ), { names: ["list", "id"] });
  parity("breadcrumbs", "Breadcrumb markup", (
    <M.Breadcrumbs aria-label="Breadcrumb">
      <li><a href="/projects">Projects</a></li>
      <li><M.BreadcrumbCurrent>Website refresh</M.BreadcrumbCurrent></li>
    </M.Breadcrumbs>
  ));
  parity("breadcrumbs", "Ancestor disclosure markup", (
    <M.Breadcrumbs aria-label="Breadcrumb">
      <M.BreadcrumbOverflow label="Show ancestor pages">
        <li><a href="/">Workspace</a></li>
        <li><a href="/team">Design team</a></li>
      </M.BreadcrumbOverflow>
      <li><a href="/projects">Projects</a></li>
      <li><M.BreadcrumbCurrent>Website refresh</M.BreadcrumbCurrent></li>
    </M.Breadcrumbs>
  ));

  // The layout renders the empty mobile dialog and wires toggles by
  // sidebarId; parts stamp the hooks and type="button".
  parity("sidebar", "Sidebar markup", (
    <M.SidebarLayout variant="docked" sidebarId="app-sidebar">
      <M.Sidebar dialogLabel="Workspace navigation">
        <header role="presentation">
          <M.SidebarItem href="/">Your app</M.SidebarItem>
          <M.SidebarClose aria-label="Close navigation">×</M.SidebarClose>
        </header>
        <nav aria-label="Workspace">
          <section>
            <h2>Workspace</h2>
            <M.SidebarItem href="/overview" aria-current="page">Overview</M.SidebarItem>
            <M.SidebarItem href="/projects">Projects</M.SidebarItem>
          </section>
        </nav>
        <footer role="presentation"><M.SidebarItem href="/account">Account</M.SidebarItem></footer>
      </M.Sidebar>
      <M.SidebarMain>
        <header>
          <M.SidebarToggle aria-label="Toggle navigation">Navigation</M.SidebarToggle>
        </header>
        <main>…page content…</main>
      </M.SidebarMain>
    </M.SidebarLayout>
  ));

  parity("header", "Header markup", (
    <header>
      <M.Header align="end" navId="primary-nav">
        <M.HeaderBrand href="../index.html">mica</M.HeaderBrand>
        <M.HeaderNav aria-label="Primary">
          <a href="../index.html">Overview</a>
          <a href="button.html">Components</a>
          <a href="header.html" aria-current="page">Navigation</a>
          <a data-compact="" href="#usage">Get started</a>
        </M.HeaderNav>
        <M.HeaderActions><a className="btn" data-variant="primary" href="#usage">Get started</a></M.HeaderActions>
        <M.HeaderMenuButton>Menu</M.HeaderMenuButton>
      </M.Header>
    </header>
  ));

  parity("navigation-menu", "Navigation menu markup", (
    <header>
      <M.Header align="end" navId="primary">
        <M.HeaderBrand href="/">Acme</M.HeaderBrand>
        <M.NavigationMenu aria-label="Primary">
          <details>
            <summary>Product</summary>
            <M.NavigationPanel style={{ "--nav-panel-width": "17rem" }}>
              <a href="/projects" aria-current="page">
                <strong>Projects</strong>
                <small>Keep every project moving.</small>
              </a>
              <a href="/teams">Teams</a>
            </M.NavigationPanel>
          </details>
          <a href="/pricing">Pricing</a>
        </M.NavigationMenu>
        <M.HeaderMenuButton>Menu</M.HeaderMenuButton>
      </M.Header>
    </header>
  ));
});

// --- prop mapping ----------------------------------------------------

describe("props map onto the attribute vocabulary", () => {
  const html = (tree: ReactNode) => renderToStaticMarkup(tree);
  test("false booleans are omitted, true is presence", () => {
    expect(html(<M.HStack wrap={false} />)).toBe("<m-hstack></m-hstack>");
    expect(html(<M.CardBody flush />)).toBe('<m-card-body flush=""></m-card-body>');
  });
  test("className and custom properties pass through", () => {
    expect(html(<M.Box className="x" style={{ "--pad": "3rem" }} />)).toBe(
      '<m-box class="x" style="--pad:3rem"></m-box>',
    );
  });
  test("sideWidth becomes side-width", () => {
    expect(html(<M.Sidecar sideWidth="sm" side="end" />)).toBe('<m-sidecar side="end" side-width="sm"></m-sidecar>');
    // a raw hyphenated attribute (unchecked by TS) can't override the mapped prop
    expect(html(<M.Sidecar sideWidth="sm" {...{ "side-width": "huge" }} />)).toBe('<m-sidecar side-width="sm"></m-sidecar>');
  });
  test("contract hooks can't be overridden; defaults can", () => {
    expect(html(<M.List data-list="nope" dividers="none" />)).toBe('<ul data-dividers="none" role="list" data-list=""></ul>');
    expect(html(<M.CalloutDismiss type="submit" data-variant="primary" />)).toBe(
      '<button type="submit" data-variant="primary" data-callout-dismiss=""></button>',
    );
  });
});

// --- 3. packaging ----------------------------------------------------

describe("packaging", () => {
  const tsc = (...args: string[]) =>
    Bun.spawnSync([join(root, "node_modules/.bin/tsc"), ...args], { cwd: root, stdout: "pipe", stderr: "pipe" });

  test("sources and type fixtures typecheck", () => {
    const run = tsc("-p", "tsconfig.json");
    expect(run.stdout.toString() + run.stderr.toString()).toBe("");
    expect(run.exitCode).toBe(0);
  }, 60_000);

  // The React docs (docs-src/react/): examples and every snippet readers
  // see, against the package's own types. Script-block replacements are
  // checked only here (they're shown, not compared to markup).
  test("React docs pages and snippets typecheck", () => {
    const run = tsc("-p", "docs-src/react/tsconfig.json");
    expect(run.stdout.toString() + run.stderr.toString()).toBe("");
    expect(run.exitCode).toBe(0);
  }, 60_000);

  test('build emits per-file, with "use client" only on client modules', () => {
    const out = mkdtempSync(join(tmpdir(), "mica-react-"));
    const run = tsc("-p", "tsconfig.build.json", "--outDir", out);
    expect(run.stdout.toString() + run.stderr.toString()).toBe("");
    const head = (f: string) => readFileSync(join(out, f), "utf8").split("\n")[0];
    expect(head("internal/modules.js")).toBe('"use client";');
    for (const f of ["index.js", "layout.js", "content.js"]) expect(head(f)).not.toContain("use client");
    for (const f of ["index.d.ts", "layout.d.ts", "content.d.ts"]) expect(readFileSync(join(out, f), "utf8")).toBeTruthy();
    // the lazy module import resolves to the package root from react/internal/
    expect(readFileSync(join(out, "internal/loaders.js"), "utf8")).toContain('import("../../avatar.js")');
    // Server components stay server components: a module without "use
    // client" calls no hooks, makes no context, and takes nothing from react
    // but createElement. Every module that does use them is marked.
    const files = [...new Bun.Glob("**/*.js").scanSync(out)];
    const clients = new Set(files.filter((f) => head(f) === '"use client";'));
    expect([...clients].sort()).toEqual(
      ["accordion.js", "choice.js", "combobox.js", "dialog.js", "header.js", "internal/modules.js", "internal/open-state.js", "internal/pending.js", "menu.js", "popover.js", "sidebar.js", "tabs.js", "toast.js"],
    );
    for (const f of files.filter((f) => !clients.has(f))) {
      const js = readFileSync(join(out, f), "utf8");
      const named = [...js.matchAll(/import\s*\{([^}]*)\}\s*from\s*"react"/g)].flatMap((m) => m[1].split(",").map((n) => n.trim()));
      for (const name of named) expect(name, `${f} imports ${name} from react`).toBe("createElement");
      expect(js, `${f} calls a hook`).not.toMatch(/\buse(?:[A-Z]\w*)?\(|createContext\(/);
    }
  }, 60_000);

  // The React guide (docs-src/pages/react.html) shows its snippets as a
  // reader will type them, /// <reference types> included. Check them the
  // way a reader's program sees them: from node_modules, against the
  // package's exports and a fresh build of react/, without skipLibCheck.
  test("React guide snippets typecheck against the installed package", () => {
    const stage = mkdtempSync(join(tmpdir(), "mica-guide-"));
    try {
      const pkg = join(stage, "node_modules/@akonwi/mica");
      mkdirSync(pkg, { recursive: true });
      for (const f of ["package.json", "mica.css", "types", ...new Bun.Glob("*.{js,d.ts}").scanSync(root)]) symlinkSync(join(root, f), join(pkg, f));
      for (const dep of ["react", "@types"]) symlinkSync(join(root, "node_modules", dep), join(stage, "node_modules", dep));
      const build = tsc("-p", "tsconfig.build.json", "--outDir", join(pkg, "react"));
      expect(build.stdout.toString() + build.stderr.toString()).toBe("");
      mkdirSync(join(stage, "src"));
      for (const f of new Bun.Glob("*.tsx").scanSync(join(root, "docs-src/react/_guide"))) copyFileSync(join(root, "docs-src/react/_guide", f), join(stage, "src", f));
      writeFileSync(join(stage, "tsconfig.json"), JSON.stringify({
        compilerOptions: { target: "es2022", module: "esnext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: false, lib: ["es2022", "dom", "dom.iterable"], types: [] },
        include: ["src"],
      }));
      const run = tsc("-p", join(stage, "tsconfig.json"));
      expect(run.stdout.toString() + run.stderr.toString()).toBe("");
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  }, 90_000);

  // A consumer's program sees every shipped declaration together, and many
  // don't skip lib checks. Two modules once declared the same global event
  // with different types (TS2717), invisible under this repo's
  // skipLibCheck. Build next to the modules (react/internal/loaders.d.ts
  // reaches ../../*.js) and typecheck a consumer that imports everything.
  test("shipped declarations typecheck together without skipLibCheck", () => {
    const out = join(root, ".react-typecheck");
    rmSync(out, { recursive: true, force: true });
    try {
      const build = tsc("-p", "tsconfig.build.json", "--outDir", out);
      expect(build.stdout.toString() + build.stderr.toString()).toBe("");
      const modules = [...new Bun.Glob("*.d.ts").scanSync(root)].map((f) => f.replace(/\.d\.ts$/, ".js"));
      expect(modules.length).toBeGreaterThan(10);
      writeFileSync(
        join(out, "consumer.tsx"),
        [
          'import * as M from "./index.js";',
          ...modules.map((m) => `import "../${m}";`),
          'import type {} from "../types/react.d.ts";',
          "export const all = M;",
          'export const tabs = document.createElement("m-tabs").selectedIndex;',
        ].join("\n"),
      );
      const run = tsc(
        "--ignoreConfig", "--noEmit", "--strict", "--skipLibCheck", "false", "--allowImportingTsExtensions",
        "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler",
        "--jsx", "react-jsx", "--lib", "es2022,dom,dom.iterable", "--types", "react",
        join(out, "consumer.tsx"),
      );
      expect(run.stdout.toString() + run.stderr.toString()).toBe("");
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }, 90_000);
});
