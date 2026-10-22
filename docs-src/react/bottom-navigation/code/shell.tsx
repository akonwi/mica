import { BottomNav } from "@akonwi/mica/react";

// React 19 hoists <meta> into <head>. The CSS belongs in your stylesheet.
export default (
  <>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <div className="app">
      <header>…</header>
      <main>…</main>
      <BottomNav aria-label="Primary">…</BottomNav>
    </div>

    <style>{`
.app {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  block-size: 100svh;
  block-size: 100dvh;
}
.app > main {
  min-block-size: 0;
  overflow: auto;
}
`}</style>
  </>
);
