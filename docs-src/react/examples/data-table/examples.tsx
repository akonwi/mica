import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  Button, Checkbox, DataTable, PageEllipsis, PageMeta, PageNumber, PageSize, PageStatus, Pagination, Skeleton,
  Table, TableClear, TableDescription, TableFilters, TableFooter, TableHeading, TableRegion, TableScroll,
  TableSearch, TableSelection, TableStateCell, TableToolbar,
} from "@akonwi/mica/react";

// Application example only: the data, sorting, selection, and paging are
// the app's. Mica supplies the markup hooks; table.js only measures overflow.

type Project = { id: number; name: string; description: string; status: string; owner: string; due: string; tasks: number; done: number };
type Column = "status" | "owner" | "due" | "tasks";
type SortKey = "name" | "owner" | "due" | "tasks";
type Scenario = "ready" | "loading" | "empty" | "error";

const names = ["Website refresh", "Mobile app", "Customer onboarding", "Autumn launch", "Design system", "Account settings", "Billing experience", "Help center", "Team directory", "Search improvements", "Analytics dashboard", "Accessibility review", "Partner portal", "Release workflow", "Content migration", "Notification center", "Reporting tools", "Workspace setup"];
const seed = (): Project[] => Array.from({ length: 54 }, (_, i) => ({
  id: i + 1,
  name: names[i % 18] + (i >= 18 ? " · " + ["", "Phase II", "Phase III"][Math.floor(i / 18)] : ""),
  description: ["A clearer experience for our customers.", "Bring the team’s best ideas together.", "Make everyday work a little simpler."][i % 3],
  status: ["Active", "Active", "Paused", "Completed"][i % 4],
  owner: ["Alex Morgan", "Sam Rivera", "Jordan Lee"][i % 3],
  due: `2026-${String(9 + Math.floor(i / 28)).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
  tasks: 4 + (i % 17),
  done: i % 9,
}));
const date = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const sticky = { "--table-sticky-offset": "3rem" } as CSSProperties;
const columns: [Column, string][] = [["status", "Status"], ["owner", "Owner"], ["due", "Due date"], ["tasks", "Tasks"]];

function DataTableExample() {
  const [data, setData] = useState(seed);
  const [scenario, setScenario] = useState<Scenario>("ready");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({ key: "name", descending: false });
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [hidden, setHidden] = useState<Set<Column>>(new Set());
  const [notice, setNotice] = useState("");
  const [action, setAction] = useState<{ id: number; left: number; top: number } | null>(null);
  const [columnsAt, setColumnsAt] = useState<{ left: number; top: number }>();
  const [viewing, setViewing] = useState<Project | null>(null);
  const [dark, setDark] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const refocus = useRef<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const rowActions = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const selectPage = useRef<HTMLInputElement>(null);
  const range = useRef<HTMLSpanElement>(null);

  // Search/filter → sort → page. Replace this local pipeline with server results as needed.
  const q = query.trim().toLowerCase();
  const filtered = scenario === "empty" ? [] : data
    .filter((r) => (r.name + " " + r.description).toLowerCase().includes(q) && (!statusFilter || r.status === statusFilter) && (!ownerFilter || r.owner === ownerFilter))
    .sort((a, b) => {
      const c = typeof a[sort.key] === "number" ? (a[sort.key] as number) - (b[sort.key] as number) : String(a[sort.key]).localeCompare(String(b[sort.key]));
      return sort.descending ? -c : c;
    });
  const unavailable = scenario === "loading" || scenario === "error";
  const total = unavailable ? 0 : filtered.length;
  const pages = Math.ceil(total / size);
  const current = Math.max(1, Math.min(page, pages || 1));
  const view = unavailable ? [] : filtered.slice((current - 1) * size, current * size);
  const picked = view.filter((r) => selected.has(r.id)).length;
  const span = 7 - hidden.size;

  // Changing what's shown clears selection (selection is page-scoped).
  const change = (apply: () => void, keepSelection = false) => {
    apply();
    if (!keepSelection) setSelected(new Set());
    rowActions.current?.matches(":popover-open") && rowActions.current.hidePopover();
  };
  const reset = () => change(() => { setQuery(""); setStatusFilter(""); setOwnerFilter(""); setPage(1); });

  // Paging keeps focus on the activated control, or moves it to the status.
  useLayoutEffect(() => {
    const key = refocus.current;
    if (!key) return;
    refocus.current = null;
    const target = document.querySelector<HTMLButtonElement>(`[data-focus="${key}"]`);
    if (target && !target.disabled && target.getClientRects().length) target.focus();
    else range.current?.focus();
  });
  useEffect(() => setDark(matchMedia("(prefers-color-scheme:dark)").matches), []);
  useEffect(() => { document.documentElement.style.colorScheme = dark ? "dark" : ""; }, [dark]);
  useEffect(() => { document.body.toggleAttribute("data-narrow", narrow); }, [narrow]);
  useEffect(() => { if (viewing) dialog.current?.showModal(); }, [viewing]);

  // Only a paging control that had focus gets it back (Safari doesn't focus buttons on click).
  const goTo = (n: number) => { refocus.current = (document.activeElement as HTMLElement | null)?.dataset.focus ?? null; change(() => setPage(n)); };
  const sortBy = (key: SortKey) => change(() => { setSort((s) => ({ key, descending: s.key === key ? !s.descending : false })); setPage(1); });
  const place = (button: HTMLElement) => {
    const r = button.getBoundingClientRect();
    return { left: Math.max(8, Math.min(r.right - 224, innerWidth - 232)), top: Math.max(8, Math.min(r.bottom + 4, innerHeight - 190)) };
  };
  const create = () => {
    const id = Math.max(...data.map((r) => r.id)) + 1;
    const project = { id, name: "Untitled project " + id, description: "Ready for your next idea.", status: "Active", owner: "Alex Morgan", due: "2026-09-30", tasks: 0, done: 0 };
    setData((d) => [project, ...d]);
    setScenario("ready");
    reset();
    setNotice("Project created.");
    setViewing(project);
  };
  const archive = (ids: Set<number>) => setData((d) => d.map((r) => (ids.has(r.id) ? { ...r, status: "Archived" } : r)));

  const numbers = [...new Set([1, pages, current - 1, current, current + 1])].filter((n) => n > 0 && n <= pages).sort((a, b) => a - b);
  const sortButton = (key: SortKey, label: string) => (
    <button data-sort={key} onClick={() => sortBy(key)}>
      {label} <span aria-hidden="true" data-sort-mark={key}>{sort.key === key ? (sort.descending ? "↓" : "↑") : "↕"}</span>
    </button>
  );
  const ariaSort = (key: SortKey) => (sort.key === key ? (sort.descending ? "descending" : "ascending") : undefined);
  const emptyState = scenario === "error"
    ? { title: "We couldn’t load projects", text: "Your view settings are saved. Try again.", label: "Try again", run: () => { change(() => setScenario("ready")); search.current?.focus(); } }
    : scenario === "empty"
      ? { title: "Your first project starts here", text: "Create a project to give your work a home.", label: "Create project", run: create }
      : { title: "No matching projects", text: "Try a different search or clear the filters.", label: "Clear filters", run: () => { reset(); search.current?.focus(); } };

  return (
    <main>
      <noscript><p>This is a static sample. Enable JavaScript to try the application’s search, sorting, selection, and pagination.</p><style>{".demo-controls,[data-table-toolbar],[data-table-footer],#create{display:none}"}</style></noscript>
      <p className="eyebrow">MICA / DATA COLLECTIONS</p>
      <h1>More than a page of rows.</h1>
      <p className="intro">A complete project collection: find, compare, select, act, and move between pages. All interactions below use local sample data.</p>
      <div className="demo-controls">
        <label><input id="mobile" type="checkbox" checked={narrow} onChange={(e) => setNarrow(e.target.checked)} /> Mobile width</label>
        <label><input id="dark" type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> Dark theme</label>
        <label>Example state <select id="scenario" value={scenario} onChange={(e) => change(() => { setScenario(e.target.value as Scenario); setPage(1); })}>
          <option value="ready">Live data</option><option value="loading">Loading</option><option value="empty">First use / empty</option><option value="error">Load failed</option>
        </select></label>
      </div>
      <DataTable aria-label="Project collection">
        <TableHeading className="collection-heading">
          <div><h2>Projects</h2><p>Keep the work in motion.</p></div>
          <Button variant="primary" size="small" id="create" onClick={create}>New project</Button>
        </TableHeading>
        <TableToolbar className="toolbar-slot">
          <TableFilters as="div" className="toolbar" inert={picked > 0}>
            <TableSearch className="search"><span data-visually-hidden="">Search projects</span><input ref={search} id="search" type="search" placeholder="Search projects…" value={query} onChange={(e) => change(() => { setQuery(e.target.value); setPage(1); })} /></TableSearch>
            <label><span data-visually-hidden="">Filter by status</span><select id="status-filter" value={statusFilter} onChange={(e) => change(() => { setStatusFilter(e.target.value); setPage(1); })}>
              <option value="">All statuses</option><option>Active</option><option>Paused</option><option>Completed</option><option>Archived</option>
            </select></label>
            <label><span data-visually-hidden="">Filter by owner</span><select id="owner-filter" value={ownerFilter} onChange={(e) => change(() => { setOwnerFilter(e.target.value); setPage(1); })}>
              <option value="">All owners</option><option>Alex Morgan</option><option>Sam Rivera</option><option>Jordan Lee</option>
            </select></label>
            <button id="columns-trigger" popoverTarget="columns" onClick={(e) => setColumnsAt(place(e.currentTarget))}>Columns</button>
            <Button variant="ghost" id="reset" hidden={!(q || statusFilter || ownerFilter)} onClick={reset}>Clear filters</Button>
          </TableFilters>
          <TableSelection className="bulk" id="bulk" aria-label="Selected project actions" hidden={!picked}>
            <strong id="selected-count" role="status" aria-atomic="true">{`${picked} selected on this page`}</strong>
            <Button size="small" id="archive-selected" onClick={() => {
              const n = selected.size;
              archive(selected);
              change(() => {});
              setNotice(`${n} projects archived.`);
              selectPage.current?.focus();
            }}>Archive</Button>
            <TableClear as="button" data-size="small" data-variant="ghost" className="clear" id="clear-selection" onClick={() => { setSelected(new Set()); selectPage.current?.focus(); }}>Clear selection</TableClear>
          </TableSelection>
        </TableToolbar>
        <TableScroll className="table-viewport" style={{ "--table-min-width": "0px" }}>
          <TableRegion className="table-scroll" aria-label="Projects table" data-state={view.length ? undefined : ""} aria-busy={scenario === "loading"}
            onScroll={() => rowActions.current?.matches(":popover-open") && rowActions.current.hidePopover()}>
            <Table>
              <caption data-visually-hidden="">Projects, with selectable rows and sortable columns</caption>
              <thead><tr>
                <th className="check" data-table-sticky="" scope="col">
                  <Checkbox ref={selectPage} id="select-page" aria-label="Select all projects on this page" disabled={!view.length}
                    checked={!!view.length && picked === view.length} indeterminate={picked > 0 && picked < view.length}
                    onChange={(e) => setSelected(new Set(e.target.checked ? view.map((r) => r.id) : []))} />
                </th>
                <th className="project" data-table-sticky="" style={sticky} scope="col" aria-sort={ariaSort("name")}>{sortButton("name", "Project")}</th>
                <th className="status" scope="col" data-column="status" hidden={hidden.has("status")}>Status</th>
                <th className="owner" scope="col" data-column="owner" hidden={hidden.has("owner")} aria-sort={ariaSort("owner")}>{sortButton("owner", "Owner")}</th>
                <th className="due" scope="col" data-column="due" hidden={hidden.has("due")} aria-sort={ariaSort("due")}>{sortButton("due", "Due date")}</th>
                <th className="tasks number" scope="col" data-column="tasks" hidden={hidden.has("tasks")} aria-sort={ariaSort("tasks")}>{sortButton("tasks", "Tasks")}</th>
                <th className="actions" scope="col"><span data-visually-hidden="">Actions</span></th>
              </tr></thead>
              <tbody id="rows">
                {scenario === "loading"
                  ? Array.from({ length: 5 }, (_, i) => <tr key={i} aria-hidden="true"><td colSpan={span} className="loading-cell"><Skeleton /></td></tr>)
                  : !total
                    ? <tr><TableStateCell colSpan={span} className="table-empty"><strong>{emptyState.title}</strong><p>{emptyState.text}</p><button onClick={emptyState.run}>{emptyState.label}</button></TableStateCell></tr>
                    : view.map((r) => (
                      <tr key={r.id} data-selected={selected.has(r.id) ? "" : undefined}>
                        <td className="check" data-table-sticky=""><input type="checkbox" checked={selected.has(r.id)} aria-label={`Select ${r.name}`}
                          onChange={(e) => setSelected((s) => { const next = new Set(s); e.target.checked ? next.add(r.id) : next.delete(r.id); return next; })} /></td>
                        <td className="project-cell" data-table-sticky="" style={sticky}>
                          <a href={`#project-${r.id}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); setViewing(r); }}>{r.name}</a>
                          <TableDescription className="project-description">{r.description}</TableDescription>
                        </td>
                        <td data-column="status" hidden={hidden.has("status")}><span className="state" data-state={r.status}>{r.status}</span></td>
                        <td data-column="owner" hidden={hidden.has("owner")}>{r.owner}</td>
                        <td data-column="due" hidden={hidden.has("due")}><time dateTime={r.due}>{date(r.due)}</time></td>
                        <td data-column="tasks" className="number" hidden={hidden.has("tasks")}>{`${Math.min(r.done, r.tasks)} / ${r.tasks}`}</td>
                        <td className="actions"><Button variant="ghost" popoverTarget="row-actions" aria-label={`Actions for ${r.name}`}
                          onClick={(e) => setAction({ id: r.id, ...place(e.currentTarget) })}>…</Button></td>
                      </tr>
                    ))}
              </tbody>
            </Table>
          </TableRegion>
        </TableScroll>
        <TableFooter className="pagination">
          <PageMeta className="page-meta">
            <span ref={range} id="range" role="status" aria-live="polite" aria-atomic="true" tabIndex={-1}>
              {scenario === "loading" ? "Loading projects…" : scenario === "error" ? "Unable to load projects" : total ? `${(current - 1) * size + 1}–${Math.min(current * size, total)} of ${total}` : "0 results"}
            </span>
            <PageSize className="page-size">Rows per page <select id="page-size" value={size} disabled={unavailable} onChange={(e) => change(() => { setSize(Number(e.target.value)); setPage(1); })}>
              <option>5</option><option>10</option><option>20</option>
            </select></PageSize>
          </PageMeta>
          <Pagination className="page-links" aria-label="Project pages" id="pagination">
            <Button data-focus="previous" variant="ghost" disabled={current <= 1} aria-label="Previous page" onClick={() => goTo(current - 1)}>← Previous</Button>
            <PageStatus className="page-status" tabIndex={-1}>{pages ? `Page ${current} of ${pages}` : "No pages"}</PageStatus>
            {numbers.map((n, i) => (
              <Fragment key={n}>
                {i > 0 && n - numbers[i - 1] > 1 && <PageEllipsis className="page-ellipsis">…</PageEllipsis>}
                <PageNumber as={Button} className="page-number" data-focus={`page-${n}`} variant="ghost" aria-label={`Page ${n}`} aria-current={n === current ? "page" : undefined} onClick={() => goTo(n)}>{n}</PageNumber>
              </Fragment>
            ))}
            <Button data-focus="next" variant="ghost" disabled={current >= pages} aria-label="Next page" onClick={() => goTo(current + 1)}>Next →</Button>
          </Pagination>
        </TableFooter>
      </DataTable>
      <p id="notice" role="status" className="caption">{notice}</p>
      <div className="notes">
        <section><h2>Predictable scope</h2><p>Select all means this page. Changing page, search, filters, or sorting clears selection. The bulk bar states the scope before an action.</p></section>
        <section><h2>One collection model</h2><p>Filters and search determine the results, sorting orders them, and pagination slices them. Search, filter, and page-size changes return to page one.</p></section>
        <section><h2>Composable pieces</h2><p>Toolbar, native table, selection bar, status surface, and pagination can stand alone. The app owns data, URLs, requests, and mutations.</p></section>
      </div>
      <div className="reference"><span>Current mica controls</span><Button variant="primary">Primary</Button><button>Default</button><button disabled>Disabled</button></div>
      <div popover="auto" className="table-menu" id="columns" style={columnsAt}>
        <h3>Visible columns</h3>
        {columns.map(([key, label]) => (
          <label key={key}><input type="checkbox" checked={!hidden.has(key)} onChange={(e) => {
            const next = new Set(hidden);
            e.target.checked ? next.delete(key) : next.add(key);
            const resetSort = next.has(sort.key as Column);
            change(() => {
              setHidden(next);
              if (resetSort) { setSort({ key: "name", descending: false }); setPage(1); }
            }, !resetSort);
          }} /> {label}</label>
        ))}
      </div>
      <div ref={rowActions} popover="auto" className="table-menu" id="row-actions" style={action ? { left: action.left, top: action.top } : undefined}>
        <h3 id="action-title">{action ? data.find((r) => r.id === action.id)!.name : "Project actions"}</h3>
        <button id="view-row" onClick={() => { rowActions.current!.hidePopover(); setViewing(data.find((r) => r.id === action!.id)!); }}>View details</button>
        <button id="archive-row" onClick={() => {
          archive(new Set([action!.id]));
          change(() => {});
          setNotice("Project archived.");
          search.current?.focus();
        }}>Archive project</button>
      </div>
      <dialog ref={dialog} id="project-dialog" aria-labelledby="dialog-title" onClose={() => setViewing(null)}>
        <h2 id="dialog-title">{viewing?.name ?? "Project details"}</h2>
        <div id="dialog-body">
          {viewing && <>
            <p>{viewing.description}</p>
            <dl><dt>Status</dt><dd>{viewing.status}</dd><dt>Owner</dt><dd>{viewing.owner}</dd><dt>Due</dt><dd>{date(viewing.due)}</dd><dt>Tasks</dt><dd>{`${Math.min(viewing.done, viewing.tasks)} of ${viewing.tasks} complete`}</dd></dl>
          </>}
        </div>
        <footer><form method="dialog"><button>Close</button></form></footer>
      </dialog>
    </main>
  );
}

export default { app: DataTableExample };
