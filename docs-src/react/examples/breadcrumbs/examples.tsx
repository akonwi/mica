import { useEffect, useState } from "react";
import { BreadcrumbCurrent, BreadcrumbOverflow, Breadcrumbs, Button } from "@akonwi/mica/react";
import { useBodyFlag, useDarkToggle } from "../demo";

function App() {
  const dark = useDarkToggle();
  const [narrow, setNarrow] = useBodyFlag("data-narrow");
  const [rtl, setRtl] = useState(false);
  const [feedback, setFeedback] = useState("Try the ancestor menu, narrow preview, or keyboard navigation.");
  useEffect(() => { if (rtl || document.documentElement.dir) document.documentElement.dir = rtl ? "rtl" : "ltr"; }, [rtl]);
  // Example destinations: the app owns navigation.
  const Crumb = ({ children }: { children: string }) => (
    <li><a href="#content" onClick={() => setFeedback(`Example destination: ${children}.`)}>{children}</a></li>
  );
  return (
    <main id="content">
      <p className="eyebrow">MICA / BREADCRUMBS</p>
      <h1>A little context.</h1>
      <p className="intro">Quiet links through the page hierarchy. Plain text for where you are. No backgrounds or borders around individual crumbs.</p>
      <div className="controls">
        <label><input type="checkbox" id="narrow" checked={narrow} onChange={(e) => setNarrow(e.target.checked)} /> 320px preview</label>
        <label><input type="checkbox" id="dark" {...dark} /> Dark theme</label>
        <label><input type="checkbox" id="rtl" checked={rtl} onChange={(e) => setRtl(e.target.checked)} /> Right to left</label>
      </div>
      <section className="stage" aria-label="Breadcrumbs in a page header">
        <Breadcrumbs aria-label="Page breadcrumb">
          <Crumb>Workspace</Crumb>
          <Crumb>Projects</Crumb>
          <Crumb>Website refresh</Crumb>
          <li><BreadcrumbCurrent>Design brief</BreadcrumbCurrent></li>
        </Breadcrumbs>
        <h2>Design brief</h2>
        <p>A shared direction for the next version of our website.</p>
        <div className="meta">
          <span>Website refresh</span>
          <span>Updated today</span>
          <span>Alex Morgan</span>
        </div>
        <p>The page title carries the emphasis. Breadcrumbs stay small and unobtrusive above it.</p>
        <Button size="small">Edit document</Button>
      </section>
      <div className="pair">
        <section>
          <h2>Full trail</h2>
          <p className="caption">Wrap naturally when space gets tight. Every ancestor stays visible.</p>
          <div className="stage">
            <Breadcrumbs aria-label="Full breadcrumb">
              <Crumb>Workspace</Crumb>
              <Crumb>Projects</Crumb>
              <li><BreadcrumbCurrent>Website refresh</BreadcrumbCurrent></li>
            </Breadcrumbs>
          </div>
        </section>
        <section>
          <h2>Collapsed ancestors</h2>
          <p className="caption">An explicit option for deeper paths. Keep the parent and current page visible.</p>
          <div className="stage">
            <Breadcrumbs aria-label="Compact breadcrumb">
              <BreadcrumbOverflow label="Show ancestor pages">
                <Crumb>Workspace</Crumb>
                <Crumb>Design team</Crumb>
                <Crumb>Active work</Crumb>
              </BreadcrumbOverflow>
              <Crumb>Projects</Crumb>
              <li><BreadcrumbCurrent>Website refresh</BreadcrumbCurrent></li>
            </Breadcrumbs>
          </div>
        </section>
      </div>
      <p className="caption" id="feedback" role="status">{feedback}</p>
      <div className="reference">
        <span>Current mica controls</span>
        <Button variant="primary">Primary</Button>
        <button>Default</button>
        <button disabled>Disabled</button>
      </div>
      <h2>Markup anatomy</h2>
      <pre tabIndex={0} aria-label="Breadcrumb markup"><code>{"<nav data-breadcrumbs aria-label=\"Breadcrumb\">\n  <ol>\n    <li><a href=\"/projects\">Projects</a></li>\n    <li><span aria-current=\"page\">Website refresh</span></li>\n  </ol>\n</nav>"}</code></pre>
      <p className="caption">Separators are decorative CSS. The full trail needs no JavaScript. The optional ancestor disclosure uses native details; the optional module adds Escape and outside-click dismissal. Nothing automatically hides destinations.</p>
    </main>
  );
}

export default { app: App };
