import { useState } from "react";
import { Checkbox, TableFilters, TableSelection, TableToolbar } from "@akonwi/mica/react";

type Row = { id: number; name: string };

// Application code, scoped to this collection: state in, attributes out.
export default function Projects({ rows }: { rows: Row[] }) {
  const [selectedIds, setSelectedIds] = useState(new Set<number>());
  const count = rows.filter((row) => selectedIds.has(row.id)).length;
  const toggle = (id: number, on: boolean) =>
    setSelectedIds((ids) => { const next = new Set(ids); on ? next.add(id) : next.delete(id); return next; });
  return (
    <>
      <TableToolbar>
        <TableFilters inert={count > 0}>…</TableFilters>
        <TableSelection aria-label="Selected project actions" hidden={count === 0}>…</TableSelection>
      </TableToolbar>
      <table>
        <thead><tr><th scope="col">
          <Checkbox aria-label="Select all projects on this page"
            checked={rows.length > 0 && count === rows.length}
            indeterminate={count > 0 && count < rows.length}
            onChange={(e) => setSelectedIds(new Set(e.target.checked ? rows.map((row) => row.id) : []))} />
        </th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} data-selected={selectedIds.has(row.id) ? "" : undefined}>
              <td><input type="checkbox" aria-label={`Select ${row.name}`} checked={selectedIds.has(row.id)}
                onChange={(e) => toggle(row.id, e.target.checked)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
