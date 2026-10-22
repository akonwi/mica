import { useRef, useState, type ReactNode } from "react";
import {
  Button,
  Header,
  HeaderActions,
  HeaderBrand,
  HeaderMenuButton,
  NavigationMenu,
  NavigationPanel,
  Segmented,
  SegmentedOption,
} from "@akonwi/mica/react";
import { useDarkToggle } from "../demo";

const workspace = [
  ["Projects", "Keep every project moving."],
  ["Tasks", "A clear view of what comes next."],
  ["Documents", "Bring decisions and context together."],
];
const organization = [
  ["Teams", "Give everyone a place to work."],
  ["Reports", "Understand progress across teams."],
  ["Integrations", "Connect the tools you already use."],
];
const resources = [
  ["Guides", "Start with a useful workflow."],
  ["Help center", "Find an answer, get unstuck."],
  ["Changelog", "See what’s new."],
];

function App() {
  const dark = useDarkToggle();
  const [narrow, setNarrow] = useState(false);
  const [align, setAlign] = useState<"start" | "end">();
  const [current, setCurrent] = useState("Projects");
  const destination = useRef<HTMLHeadingElement>(null);

  // Example destinations: the link still navigates to #destination; the app
  // marks it current and moves focus to the heading it names.
  const go = (name: string) => () => {
    setCurrent(name);
    destination.current!.tabIndex = -1;
    destination.current!.focus();
  };
  const link = (name: string, children: ReactNode, props: object = {}) => (
    <a key={name} href="#destination" aria-current={current === name ? "page" : undefined} onClick={go(name)} {...props}>
      {children}
    </a>
  );
  const rich = ([name, note]: string[]) => link(name, <><strong>{name}</strong><small>{note}</small></>);

  return (
    <main>
      <p className="eyebrow">MICA / NAVIGATION MENU</p>
      <h1>More room for navigation.</h1>
      <p className="intro">Direct destinations, compact dropdowns, and richer link panels in the same header. On mobile, groups expand inside one Menu panel.</p>
      <div className="controls">
        <fieldset>
          <legend data-visually-hidden="">Preview width</legend>
          <Segmented name="width" value={narrow ? "narrow" : "wide"} onValueChange={(value) => setNarrow(value === "narrow")}>
            <SegmentedOption value="wide">Desktop</SegmentedOption>
            <SegmentedOption value="narrow">Mobile</SegmentedOption>
          </Segmented>
        </fieldset>
        <label><input type="checkbox" id="align" checked={align === "end"} onChange={(e) => setAlign(e.target.checked ? "end" : "start")} /> Right-aligned links</label>
        <label><input type="checkbox" id="dark" {...dark} /> Dark theme</label>
      </div>
      <div className="stage" data-narrow={narrow ? "" : undefined}>
        <header>
          <Header align={align} navId="site-nav">
            <HeaderBrand href="#destination">Fieldwork</HeaderBrand>
            <NavigationMenu aria-label="Primary">
              <details name="site-groups">
                <summary>Product</summary>
                <NavigationPanel>
                  <div className="link-grid">
                    <section><h2>Workspace</h2>{workspace.map(rich)}</section>
                    <section><h2>Organization</h2>{organization.map(rich)}</section>
                  </div>
                  {link("Explore the product →", "Explore the product →", { className: "panel-footer" })}
                </NavigationPanel>
              </details>
              <details name="site-groups">
                <summary>Resources</summary>
                <NavigationPanel style={{ "--nav-panel-width": "17rem" }}>{resources.map(rich)}</NavigationPanel>
              </details>
              {link("Pricing", "Pricing")}
              <a aria-disabled="true">Enterprise</a>
              {link("Get started", "Get started", { "data-compact": "" })}
            </NavigationMenu>
            <HeaderActions><Button as="a" variant="primary" href="#destination">Get started</Button></HeaderActions>
            <HeaderMenuButton>Menu</HeaderMenuButton>
          </Header>
        </header>
        <div className="page">
          <p className="eyebrow">YOUR WORK, IN ONE PLACE</p>
          <h2 id="destination" ref={destination}>{current}</h2>
          <p>Open Product for a grouped panel, or Resources for a compact dropdown. Both work with click, touch, and keyboard.</p>
          <p>Try narrowing the preview with a menu open. The same links become inline disclosures.</p>
        </div>
      </div>
      <div className="reference">
        <span>Current mica controls</span>
        <Button variant="primary">Primary</Button>
        <button>Default</button>
        <button disabled>Disabled</button>
      </div>
      <h2>Markup anatomy</h2>
      <p><code>nav[data-navigation-menu]</code> accepts direct links and native <code>details</code> groups. Each group has a <code>summary</code> and an authored <code>[data-nav-panel]</code>. Rich layouts compose ordinary links, headings, and Mica layout elements.</p>
      <p>The header module adds Escape, outside-click dismissal, and panel placement. Normal Tab navigation remains available. Panels open on click, touch, Enter, or Space.</p>
    </main>
  );
}

export default { app: App };
