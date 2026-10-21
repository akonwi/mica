// Fixture app for tools/react-browser-check.tsx. Rendered on the server AND
// hydrated in the browser, so it imports the built package exactly as a
// consumer would: through the `@akonwi/mica/react` export.
import { lazy, Suspense } from "react";
import { Avatar, Badge, Card, CardBody, CardHeader, HStack, List, ListBody, ListItem, Table, TableRegion, TableScroll, VStack } from "@akonwi/mica/react";

const Late = lazy(() => import("./late.tsx"));

export function App() {
  return (
    <VStack id="stack" gap="lg">
      <HStack gap="sm" wrap>
        <Avatar id="blob" blobatar="akonwi" role="img" aria-label="Akonwi Ngoh">AN</Avatar>
        <Avatar id="plain" role="img" aria-label="Plain initials">PI</Avatar>
        <Badge variant="success">Live</Badge>
      </HStack>
      <TableScroll id="scroll" style={{ "--table-min-width": "200rem" }}>
        <TableRegion aria-label="Wide table">
          <Table><thead><tr><th scope="col">A very wide table</th></tr></thead><tbody><tr><td>Row</td></tr></tbody></Table>
        </TableRegion>
      </TableScroll>
      <Suspense fallback={<p>Loading…</p>}>
        <Late />
      </Suspense>
      <Card>
        <CardHeader><h2>Notes</h2></CardHeader>
        <CardBody flush divider>
          <List ordered>
            <ListItem><ListBody><p>First</p></ListBody></ListItem>
          </List>
        </CardBody>
      </Card>
    </VStack>
  );
}
