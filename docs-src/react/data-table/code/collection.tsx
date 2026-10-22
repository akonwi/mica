import { DataTable, Table, TableHeading, TableRegion, TableScroll } from "@akonwi/mica/react";

// <TableScroll> loads table.js on the client: optional overflow indicators.
export default (
  <DataTable aria-labelledby="projects-title">
    <TableHeading>
      <div><h2 id="projects-title">Projects</h2><p>Keep the work in motion.</p></div>
      <a href="/projects/new">New project</a>
    </TableHeading>
    <TableScroll style={{ "--table-min-width": "36rem" }}>
      <TableRegion aria-label="Projects table">
        <Table>
          <caption data-visually-hidden="">Projects and their owners</caption>
          <thead><tr><th scope="col">Project</th><th scope="col">Owner</th></tr></thead>
          <tbody><tr><td><a href="/projects/website">Website refresh</a></td><td>Alex Morgan</td></tr></tbody>
        </Table>
      </TableRegion>
    </TableScroll>
  </DataTable>
);
