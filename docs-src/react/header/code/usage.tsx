import { Button, Header, HeaderActions, HeaderBrand, HeaderMenuButton, HeaderNav } from "@akonwi/mica/react";

// <Header> loads header.js on the client and wires the Menu button to the nav.
export default (
  <header>
    <Header align="end">
      <HeaderBrand href="../index.html">mica</HeaderBrand>
      <HeaderNav aria-label="Primary">
        <a href="../index.html">Overview</a>
        <a href="button.html">Components</a>
        <a href="header.html" aria-current="page">Navigation</a>
        <a data-compact="" href="#usage">Get started</a>
      </HeaderNav>
      <HeaderActions><Button as="a" variant="primary" href="#usage">Get started</Button></HeaderActions>
      <HeaderMenuButton>Menu</HeaderMenuButton>
    </Header>
  </header>
);

// parity: the Menu button targets the nav by a generated id.
export const parity = { names: ["id", "popovertarget"] };
