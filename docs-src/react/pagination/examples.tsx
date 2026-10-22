import { PageEllipsis, PageNumber, PageStatus, Pagination, PageMeta, TableFooter } from "@akonwi/mica/react";

export default {
  example: (
    <TableFooter as="div">
      <PageMeta as="span">11–20 of 54</PageMeta>
      <Pagination aria-label="Pagination example">
        <a href="?page=1" aria-label="Previous page">← Previous</a>
        <PageStatus>Page 2 of 6</PageStatus>
        <PageNumber href="?page=1" aria-label="Page 1">1</PageNumber>
        <PageNumber href="?page=2" aria-current="page" aria-label="Page 2">2</PageNumber>
        <PageNumber href="?page=3" aria-label="Page 3">3</PageNumber>
        <PageEllipsis>…</PageEllipsis>
        <PageNumber href="?page=6" aria-label="Page 6">6</PageNumber>
        <a href="?page=3" aria-label="Next page">Next →</a>
      </Pagination>
    </TableFooter>
  ),
};
