// app/page.tsx: a server component, no "use client".
import { Card, CardBody, Tab, Tabs, TabsList, TabsPanel, VStack } from "@akonwi/mica/react";

export default function Page() {
  return (
    <VStack gap="lg">
      <Card>
        <CardBody><p>Rendered on the server; no JavaScript for this part.</p></CardBody>
      </Card>
      <Tabs defaultValue="activity">
        <TabsList aria-label="Project">
          <Tab value="activity">Activity</Tab>
          <Tab value="settings">Settings</Tab>
        </TabsList>
        <TabsPanel value="activity">…</TabsPanel>
        <TabsPanel value="settings">…</TabsPanel>
      </Tabs>
    </VStack>
  );
}
