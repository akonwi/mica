import { Sidebar, SidebarClose, SidebarItem, SidebarLayout, SidebarMain, SidebarToggle } from "@akonwi/mica/react";

// <SidebarLayout> loads sidebar.js on the client, renders the mobile
// dialog, and wires every toggle to the panel by sidebarId.
export default (
  <SidebarLayout variant="docked" sidebarId="app-sidebar" dialogLabel="Workspace navigation">
    <Sidebar>
      <header role="presentation">
        <SidebarItem href="/">Your app</SidebarItem>
        <SidebarClose aria-label="Close navigation">×</SidebarClose>
      </header>
      <nav aria-label="Workspace">
        <section>
          <h2>Workspace</h2>
          <SidebarItem href="/overview" aria-current="page">Overview</SidebarItem>
          <SidebarItem href="/projects">Projects</SidebarItem>
        </section>
      </nav>
      <footer role="presentation"><SidebarItem href="/account">Account</SidebarItem></footer>
    </Sidebar>
    <SidebarMain>
      <header>
        <SidebarToggle aria-label="Toggle navigation">Navigation</SidebarToggle>
      </header>
      <main>…page content…</main>
    </SidebarMain>
  </SidebarLayout>
);
