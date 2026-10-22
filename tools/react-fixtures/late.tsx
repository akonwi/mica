// Code-split section: on the client its Suspense boundary hydrates after
// the root commits — after avatar.js may already have upgraded its avatar.
import { Gated } from "./gated.tsx";
import { Avatar, Tab, Table, TableRegion, TableScroll, Tabs, TabsList, TabsPanel } from "@akonwi/mica/react";

export default function Late() {
  return (
    <>
      <Avatar id="late" blobatar="late-seed" role="img" aria-label="Late hydration">LH</Avatar>
      <TableScroll id="late-scroll" style={{ "--table-min-width": "200rem" }}>
          <TableRegion aria-label="Wide table">
            <Table><thead><tr><th scope="col">A very wide table</th></tr></thead><tbody><tr><td>Row</td></tr></tbody></Table>
          </TableRegion>
        </TableScroll>
      <Tabs id="tabs-late" defaultValue="y">
          <TabsList aria-label="Late tabs"><Tab value="x">X</Tab><Tab value="y">Y</Tab></TabsList>
          <TabsPanel value="x">ex</TabsPanel><TabsPanel value="y">why</TabsPanel>
        </Tabs>
      <Gated id="late" />
    </>
  );
}
