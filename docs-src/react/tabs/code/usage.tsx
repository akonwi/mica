import { Tab, Tabs, TabsList, TabsPanel } from "@akonwi/mica/react";

export default (
  <Tabs variant="underline" defaultValue="attacking">
    <TabsList aria-label="Leader category">
      <Tab value="overall">Overall</Tab>
      <Tab value="attacking">Attacking</Tab>
    </TabsList>
    <TabsPanel value="overall">…overall panel…</TabsPanel>
    <TabsPanel value="attacking">…attacking panel…</TabsPanel>
  </Tabs>
);

// parity: tabs pair with panels by value (generated ids), select through defaultValue, and never submit.
export const parity = { names: ["id", "aria-controls"], pairs: ['type="button"', 'selected=""'] };
