import { PageEllipsis, PageMeta, PageNumber, PageSize, PageStatus, Pagination, TableFooter } from "@akonwi/mica/react";

export default (
  <TableFooter>
    <PageMeta>
      <span role="status" aria-atomic="true">1–10 of 54</span>
      <PageSize>Rows per page
        <select name="size" defaultValue="10"><option>10</option><option>20</option></select>
      </PageSize>
    </PageMeta>
    <Pagination aria-label="Project pages">
      <span aria-disabled="true">← Previous</span>
      <PageStatus>Page 1 of 6</PageStatus>
      <PageNumber href="?page=1" aria-current="page" aria-label="Page 1">1</PageNumber>
      <PageNumber href="?page=2" aria-label="Page 2">2</PageNumber>
      <PageEllipsis>…</PageEllipsis>
      <PageNumber href="?page=6" aria-label="Page 6">6</PageNumber>
      <a href="?page=2" aria-label="Next page">Next →</a>
    </Pagination>
  </TableFooter>
);
