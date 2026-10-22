import { TableClear, TableFilters, TableSearch, TableSelection, TableToolbar } from "@akonwi/mica/react";

export default (
  <TableToolbar>
    <TableFilters action="/projects" method="get">
      <TableSearch>Search projects <input type="search" name="q" /></TableSearch>
      <button>Search</button>
    </TableFilters>
    <TableSelection aria-label="Selected project actions" hidden>
      <strong role="status">2 selected on this page</strong>
      <button type="button">Archive</button>
      <TableClear>Clear selection</TableClear>
    </TableSelection>
  </TableToolbar>
);
