// Code-split section: on the client its Suspense boundary hydrates after
// the root commits — after avatar.js may already have upgraded its avatar.
import { Avatar, Table, TableRegion, TableScroll } from "@akonwi/mica/react";

export default function Late() {
  return (
    <>
      <Avatar id="late" blobatar="late-seed" role="img" aria-label="Late hydration">LH</Avatar>
      <TableScroll id="late-scroll" style={{ "--table-min-width": "200rem" }}>
          <TableRegion aria-label="Wide table">
            <Table><thead><tr><th scope="col">A very wide table</th></tr></thead><tbody><tr><td>Row</td></tr></tbody></Table>
          </TableRegion>
        </TableScroll>
    </>
  );
}
