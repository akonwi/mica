import { Box, Button, Header, HeaderActions, HeaderBrand, HeaderMenuButton, HeaderNav } from "@akonwi/mica/react";

// Links are relative to the React edition (docs/react/).
function SiteHeader({ align, label, navId }: { align?: "end"; label: string; navId: string }) {
  return (
    <>
      <Header align={align} navId={navId}>
        <HeaderBrand href="../../index.html">mica</HeaderBrand>
        <HeaderNav aria-label={label}>
          <a href="../../index.html">Overview</a>
          <a href="button.html">Components</a>
          <a href="header.html" aria-current="page">Navigation</a>
          <a data-compact="" href="#usage">Get started</a>
        </HeaderNav>
        <HeaderActions as="div"><Button as="a" variant="primary" href="#usage">Get started</Button></HeaderActions>
        <HeaderMenuButton>Menu</HeaderMenuButton>
      </Header>
      <Box><p>Ordinary links, one quiet header. Try Menu when the container is narrow.</p></Box>
    </>
  );
}

export default {
  wide: <SiteHeader label="Header example" navId="header-wide" />,
  end: <SiteHeader align="end" label="Right-aligned example" navId="header-end" />,
  narrow: <SiteHeader label="Narrow example" navId="header-narrow" />,
};
