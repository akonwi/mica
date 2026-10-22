// JS-enhanced fixture for tools/react-browser-check.tsx (/enhanced): tabs,
// menu, command, combobox, breadcrumbs, toast — driven through React while
// their modules own behavior. Callbacks log to window.__log.
import { useState } from "react";
import {
  BreadcrumbCurrent,
  BreadcrumbOverflow,
  Breadcrumbs,
  Combobox,
  ComboboxInput,
  ComboboxOptions,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPalette,
  Menu,
  MenuBack,
  Popover,
  PopoverTrigger,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  useToast,
} from "@akonwi/mica/react";

const log = (entry: string) => {
  if (typeof window !== "undefined") ((window as any).__log ??= []).push(entry);
};

const CITIES = ["Paris", "Porto", "Prague", "Oslo"];

export function Enhanced() {
  const showToast = useToast();
  const [tab, setTab] = useState("b");
  const [rejectTabs, setRejectTabs] = useState(false);
  const [extraTab, setExtraTab] = useState(false);
  const [query, setQuery] = useState("");
  // undefined until first toggled: the status element is added after enhancement
  const [status, setStatus] = useState<string | null | undefined>(undefined);
  const [hint, setHint] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main>
      {/* Uncontrolled: defaultValue selects through the element. */}
      <Tabs id="tabs-plain" defaultValue="two">
        <TabsList aria-label="Plain">
          <Tab value="one">One</Tab>
          <Tab value="two">Two</Tab>
        </TabsList>
        <TabsPanel value="one">first</TabsPanel>
        <TabsPanel value="two">second</TabsPanel>
      </Tabs>

      {/* Controlled; can reject; can grow a tab at runtime. */}
      <Tabs
        id="tabs-ctl"
        value={tab}
        onValueChange={(v) => {
          log(`tab:${v}`);
          if (!rejectTabs) setTab(v);
        }}
      >
        <TabsList aria-label="Controlled">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
          {extraTab && <Tab value="c">C</Tab>}
        </TabsList>
        <TabsPanel value="a">alpha</TabsPanel>
        <TabsPanel value="b">beta</TabsPanel>
        {extraTab && <TabsPanel value="c">gamma</TabsPanel>}
      </Tabs>
      <p id="tab-state">{tab}</p>
      <button id="tab-set-a" type="button" onClick={() => setTab("a")}>Select A</button>
      <button id="tab-reject" type="button" onClick={() => setRejectTabs(true)}>Reject tabs</button>
      <button id="tab-grow" type="button" onClick={() => { setRejectTabs(false); setExtraTab(true); }}>Add C</button>
      <button id="tab-drop" type="button" onClick={() => setExtraTab(false)}>Drop C</button>
      {/* One commit changes the tabs and the value together. */}
      <button id="tab-grow-select" type="button" onClick={() => { setExtraTab(true); setTab("c"); }}>Add and select C</button>

      <Popover id="actions" open={menuOpen} onOpenChange={(o) => { log(`menu:${o}`); setMenuOpen(o); }}>
        <PopoverTrigger id="more">More</PopoverTrigger>
        <Menu align="end" aria-label="File actions">
          <button type="button" id="open-file" onClick={() => log("open-file")}>Open file</button>
          <Popover id="people">
            <PopoverTrigger id="reassign"><span>Reassign</span><span aria-hidden="true">›</span></PopoverTrigger>
            <Menu aria-label="Reassign to">
              <MenuBack>← Back</MenuBack>
              <button type="button" id="alex" onClick={() => log("alex")}>Alex Morgan</button>
            </Menu>
          </Popover>
        </Menu>
      </Popover>

      <CommandPalette id="palette">
        <header><CommandInput id="command-input" aria-label="Find a command" /></header>
        <CommandList aria-label="Commands">
          <CommandGroup>
            <h3>Workspace</h3>
            <CommandItem id="cmd-create" keywords="add new" onClick={() => log("create")}>Create project</CommandItem>
            <CommandItem id="cmd-settings" as="a" href="#settings">Settings</CommandItem>
          </CommandGroup>
        </CommandList>
        <CommandEmpty id="command-empty">No matching commands.</CommandEmpty>
      </CommandPalette>

      <Combobox
        id="city"
        status={status}
        onOptionSelect={({ key, value }) => log(`city:${key}=${value}`)}
      >
        {hint && <p id="city-hint">Inserted before the input after enhancement</p>}
        <ComboboxInput id="city-input" aria-label="City" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ComboboxOptions>
          {CITIES.map((city) => (
            <option key={city} value={city} data-key={city.toLowerCase()} />
          ))}
        </ComboboxOptions>
        {hint && <p id="city-hint-end">Inserted after the options after enhancement</p>}
      </Combobox>
      <p id="city-state">{query}</p>
      <button id="city-status" type="button" onClick={() => setStatus((s) => (s ? null : "Searching…"))}>Toggle status</button>
      <button id="city-hint-toggle" type="button" onClick={() => setHint((h) => !h)}>Toggle hint</button>

      <Breadcrumbs aria-label="Breadcrumb">
        <BreadcrumbOverflow id="crumbs-more" label="Show ancestor pages">
          <li><a href="#workspace">Workspace</a></li>
        </BreadcrumbOverflow>
        <li><a href="#projects">Projects</a></li>
        <li><BreadcrumbCurrent>Website refresh</BreadcrumbCurrent></li>
      </Breadcrumbs>

      <button id="toast" type="button" onClick={() => void showToast("Saved", { description: "All good.", variant: "success", duration: 60000 })}>
        Save
      </button>
    </main>
  );
}
