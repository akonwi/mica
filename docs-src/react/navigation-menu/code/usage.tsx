import { Header, HeaderBrand, HeaderMenuButton, NavigationMenu, NavigationPanel } from "@akonwi/mica/react";

// <Header> loads header.js on the client and wires the Menu button to the nav.
export default (
  <header>
    <Header align="end" navId="primary">
      <HeaderBrand href="/">Acme</HeaderBrand>
      <NavigationMenu aria-label="Primary">
        <details>
          <summary>Product</summary>
          <NavigationPanel style={{ "--nav-panel-width": "17rem" }}>
            <a href="/projects" aria-current="page">
              <strong>Projects</strong>
              <small>Keep every project moving.</small>
            </a>
            <a href="/teams">Teams</a>
          </NavigationPanel>
        </details>
        <a href="/pricing">Pricing</a>
      </NavigationMenu>
      <HeaderMenuButton>Menu</HeaderMenuButton>
    </Header>
  </header>
);
