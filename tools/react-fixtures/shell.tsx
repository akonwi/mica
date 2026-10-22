// Navigation shell fixture for tools/react-browser-check.tsx (/shell):
// header.js and sidebar.js own behavior; React hears the sidebar through
// onToggle/useSidebar, renders navigation groups conditionally, and (on
// purpose, against the contract) drops the Sidebar while it lives in the
// mobile dialog. Callbacks log to window.__log.
import { startTransition, useState } from "react";
import {
  Header, HeaderBrand, HeaderMenuButton, NavigationMenu, NavigationPanel,
  Sidebar, SidebarClose, SidebarIcon, SidebarItem, SidebarLabel, SidebarLayout, SidebarMain, SidebarToggle, useSidebar,
} from "@akonwi/mica/react";

const log = (entry: string) => {
  if (typeof window !== "undefined") ((window as any).__log ??= []).push(entry);
};

function Status() {
  const sidebar = useSidebar();
  return (
    <>
      <p id="shell-state">{sidebar.state ? `${sidebar.state.expanded}:${sidebar.state.mobile}` : "none"}</p>
      <button id="shell-open" type="button" onClick={sidebar.open}>Open through useSidebar</button>
    </>
  );
}

export function Shell() {
  const [extraGroup, setExtraGroup] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [second, setSecond] = useState(false);
  return (
    <>
      <Header id="shell-header" align="end">
        <HeaderBrand href="#home">Acme</HeaderBrand>
        <NavigationMenu aria-label="Primary">
          <details id="group-one"><summary>One</summary><NavigationPanel><a href="#one">One link</a></NavigationPanel></details>
          {extraGroup && (
            <details id="group-two"><summary>Two</summary><NavigationPanel><a href="#two">Two link</a></NavigationPanel></details>
          )}
          <a href="#pricing">Pricing</a>
        </NavigationMenu>
        <HeaderMenuButton>Menu</HeaderMenuButton>
      </Header>
      <button id="add-group" type="button" onClick={() => setExtraGroup(true)}>Add group</button>
      <button id="narrow" type="button" onClick={() => setNarrow(true)}>Narrow</button>
      <button id="drop-sidebar" type="button" onClick={() => setShowSidebar(false)}>Drop sidebar</button>
      {/* A non-urgent client render after sidebar.js registered: its first
          report comes in a microtask, before passive effects would run. */}
      <button id="mount-second" type="button" onClick={() => startTransition(() => setSecond(true))}>Mount second</button>
      {second && (
        <SidebarLayout id="second" sidebarId="second-sidebar" dialogLabel="Second navigation" persist="false" onToggle={(s) => log(`second:${s.expanded}:${s.mobile}`)}>
          <Sidebar>
            <header role="presentation"><SidebarClose aria-label="Close navigation">×</SidebarClose></header>
            <nav aria-label="Second"><SidebarItem href="#s">S</SidebarItem></nav>
          </Sidebar>
          <SidebarMain><SidebarToggle aria-label="Toggle navigation">Nav</SidebarToggle></SidebarMain>
        </SidebarLayout>
      )}

      <SidebarLayout
        id="shell"
        sidebarId="shell-sidebar"
        dialogLabel="Shell navigation"
        collapse="icon"
        persist="false"
        onToggle={(s) => log(`toggle:${s.expanded}:${s.mobile}`)}
        style={{ width: narrow ? "30rem" : "60rem", "--sidebar-height": "16rem" }}
      >
        {showSidebar && (
          <Sidebar>
            <header role="presentation"><SidebarClose aria-label="Close navigation">×</SidebarClose></header>
            <nav aria-label="Shell">
              <SidebarItem href="#overview" aria-label="Overview"><SidebarIcon>O</SidebarIcon><SidebarLabel>Overview</SidebarLabel></SidebarItem>
            </nav>
          </Sidebar>
        )}
        <SidebarMain>
          <SidebarToggle id="shell-toggle" aria-label="Toggle navigation">Nav</SidebarToggle>
          <Status />
        </SidebarMain>
      </SidebarLayout>
    </>
  );
}
