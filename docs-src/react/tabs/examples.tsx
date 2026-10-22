import { Tab, Tabs, TabsList, TabsPanel, VStack } from "@akonwi/mica/react";

const leaders = ["Overall", "Attacking", "Passing", "Defending", "Goalkeeping"];

export default {
  examples: (
    <VStack gap="lg">
      <div>
        <h3>Default</h3>
        <Tabs defaultValue="account">
          <TabsList aria-label="Settings section">
            <Tab value="account">Account</Tab>
            <Tab value="password">Password</Tab>
            <Tab value="team">Team</Tab>
          </TabsList>
          <TabsPanel value="account"><p>Account settings panel.</p></TabsPanel>
          <TabsPanel value="password"><p>Password panel. Try the arrow keys — roving tabindex, automatic activation.</p></TabsPanel>
          <TabsPanel value="team"><p>Team panel.</p></TabsPanel>
        </Tabs>
      </div>
      <div>
        <h3>Underline</h3>
        <Tabs variant="underline" defaultValue="Attacking">
          <TabsList aria-label="Leader category">
            {leaders.map((name) => <Tab key={name} value={name}>{name}</Tab>)}
          </TabsList>
          {leaders.map((name) => <TabsPanel key={name} value={name}><p>{`${name} leaders.`}</p></TabsPanel>)}
        </Tabs>
      </div>
    </VStack>
  ),
  overflow: (
    <Tabs variant="underline" defaultValue="Overall" style={{ maxInlineSize: "20rem" }}>
      <TabsList aria-label="Constrained leader category">
        {leaders.map((name) => <Tab key={name} value={name}>{name}</Tab>)}
      </TabsList>
      {leaders.map((name) => (
        <TabsPanel key={name} value={name}>
          <p>{name === "Overall" ? "The rail is constrained to 20rem; tabs keep their intrinsic width and overflow scrolls." : `${name} leaders.`}</p>
        </TabsPanel>
      ))}
    </Tabs>
  ),
};
