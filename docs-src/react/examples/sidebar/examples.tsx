import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  Badge,
  Button,
  Sidebar,
  SidebarBadge,
  SidebarChevron,
  SidebarClose,
  SidebarIcon,
  SidebarItem,
  SidebarLabel,
  SidebarLayout,
  SidebarMain,
  SidebarSubnav,
  SidebarToggle,
  Stat,
  StatGrid,
  useSidebar,
} from "@akonwi/mica/react";
import { previewChannel, usePreview } from "../demo";

// Demo application behavior only: sidebar state is owned by sidebar.js.
// The docs page drives the variant and scheme; ?variant=inset starts inset.
type Options = { variant?: string; scheme?: string };
const preview = previewChannel<Options>("sidebar.preview", () => ({ variant: new URL(location.href).searchParams.get("variant") ?? undefined }));
const serverOptions: Options = {};

const stroke = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const Icon = ({ children }: { children: ReactNode }) => <SidebarIcon as="svg" {...stroke}>{children}</SidebarIcon>;
const Updown = () => <SidebarChevron as="svg" {...stroke}><path d="m8 9 4-4 4 4m-8 6 4 4 4-4" /></SidebarChevron>;

type Page = { title: string; crumb: string; key: string };

function Workspace() {
  const sidebar = useSidebar();
  const [page, setPage] = useState<Page>({ title: "All projects", crumb: "Projects", key: "all-projects" });
  const [workspace, setWorkspace] = useState("Fieldwork");
  const [feedback, setFeedback] = useState("");
  const title = useRef<HTMLHeadingElement>(null);

  const navigate = (label: string, key: string) => {
    setPage({ title: label, crumb: label, key });
    if (sidebar.state?.mobile) sidebar.close();
    title.current!.focus({ preventScroll: true });
    history.replaceState(null, "", `#${key}`);
  };
  const link = (key: string, label: string, children: ReactNode, labelled = true) => (
    <SidebarItem
      href={`#${key}`}
      aria-label={labelled ? label : undefined}
      title={labelled ? label : undefined}
      aria-current={page.key === key ? "page" : undefined}
      onClick={(event: MouseEvent) => { event.preventDefault(); navigate(label, key); }}
    >
      {children}
    </SidebarItem>
  );
  const item = (key: string, label: string, icon: ReactNode, badge?: string) =>
    link(key, label, <>{icon}<SidebarLabel>{label}</SidebarLabel>{badge && <SidebarBadge>{badge}</SidebarBadge>}</>);

  return (
    <>
      <Sidebar dialogLabel="Workspace navigation">
        <header role="presentation">
          <SidebarItem as="button" className="workspace-button" type="button" popoverTarget="workspace-menu" aria-label="Switch workspace" title="Switch workspace">
            <span className="brand-mark" data-sidebar-icon="">F</span>
            <SidebarLabel><span className="identity"><strong id="workspace-name">{workspace}</strong><small>Team workspace</small></span></SidebarLabel>
            <Updown />
          </SidebarItem>
          <SidebarClose data-variant="ghost" id="close-sidebar" aria-label="Close navigation" title="Close navigation">
            <svg aria-hidden="true" {...stroke}><path d="m6 6 12 12M18 6 6 18" /></svg>
          </SidebarClose>
        </header>
        <nav aria-label="Workspace navigation">
          <section>
            <h2>Workspace</h2>
            {item("home", "Overview", <Icon><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></Icon>)}
            {item("inbox", "Inbox", <Icon><path d="m5 4-3 12v4h20v-4L19 4Z" /><path d="M2 15h6l2 3h4l2-3h6" /></Icon>, "8")}
            <details open>
              <SidebarItem as="summary" aria-label="Projects" title="Projects">
                <Icon><path d="M3 5h7l2 3h9v12H3Z" /></Icon>
                <SidebarLabel>Projects</SidebarLabel>
                <SidebarChevron as="svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m9 5 7 7-7 7" /></SidebarChevron>
              </SidebarItem>
              <SidebarSubnav>
                {link("all-projects", "All projects", "All projects", false)}
                {link("website", "Website refresh", "Website refresh", false)}
                {link("mobile-app", "Mobile app", "Mobile app", false)}
              </SidebarSubnav>
            </details>
            <SidebarItem role="link" aria-disabled="true" aria-label="Reports" title="Reports">
              <Icon><path d="M4 3v17h17M9 16v-5m5 5V7m5 9V3" /></Icon>
              <SidebarLabel>Reports</SidebarLabel>
            </SidebarItem>
          </section>
          <section>
            <h2>Organization</h2>
            {item("people", "Team", <Icon><circle cx="9" cy="8" r="3" /><path d="M3 20v-3a6 6 0 0 1 12 0v3m2-15a3 3 0 0 1 0 6m1 3c3 0 4 2 4 5" /></Icon>)}
            {item("settings", "Settings", <Icon><path d="M4 6h16M4 12h16M4 18h16" /><path d="M8 3v6m8 0v6M10 15v6" /></Icon>)}
          </section>
          <section>
            <h2>Resources</h2>
            {item("help", "Help & support", <Icon><circle cx="12" cy="12" r="9" /><path d="M9 9a3 3 0 1 1 4 3c-1 0-1 1-1 2m0 3v1" /></Icon>)}
          </section>
        </nav>
        <footer role="presentation">
          <SidebarItem as="button" className="account" type="button" popoverTarget="account-menu" aria-label="Account options" title="Account options">
            <span className="avatar" data-sidebar-icon="">AN</span>
            <SidebarLabel><span className="identity"><strong>Akonwi Ngoh</strong><small>Personal account</small></span></SidebarLabel>
            <Updown />
          </SidebarItem>
        </footer>
        <ChoicePopover id="workspace-menu" heading="Switch workspace">
          {["Fieldwork", "Personal"].map((name) => (
            <Button key={name} type="button" variant="ghost" data-workspace={name} onClick={(e) => { setWorkspace(name); hide(e); }}>{name}</Button>
          ))}
        </ChoicePopover>
        <ChoicePopover id="account-menu" heading="Akonwi Ngoh">
          {["Profile", "Preferences"].map((name) => (
            <Button key={name} type="button" variant="ghost" data-account={name} onClick={(e) => { hide(e); navigate(name, name.toLowerCase()); }}>{name}</Button>
          ))}
        </ChoicePopover>
      </Sidebar>
      <SidebarMain className="content">
        <header className="content-bar">
          <SidebarToggle id="sidebar-toggle" data-variant="ghost" aria-label="Toggle navigation" title="Toggle navigation">
            <svg aria-hidden="true" {...stroke}><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M9 3v18" /></svg>
          </SidebarToggle>
          <span className="crumb"><span className="desktop-only">{"Workspace \u00a0 / \u00a0 "}</span><strong id="breadcrumb">{page.crumb}</strong></span>
          <Button className="right" type="button" variant="ghost" id="help-button" onClick={() => navigate("Help & support", "help")}>Help</Button>
        </header>
        <main className="content-body" id="main-content">
          <div className="title-row">
            <div>
              <h1 id="page-title" tabIndex={-1} ref={title}>{page.title}</h1>
              <p id="page-description">{page.title === "All projects" ? "The work in motion across your team." : `A preview of the ${page.title.toLowerCase()} section.`}</p>
            </div>
            <Button type="button" variant="primary" id="new-project" onClick={() => setFeedback("New project selected — application behavior would start here.")}>
              <svg aria-hidden="true" {...stroke}><path d="M12 5v14M5 12h14" /></svg>{" New project"}
            </Button>
          </div>
          <StatGrid>
            <Stat><dt>Active projects</dt><dd><strong>12</strong><small>Across three teams</small></dd></Stat>
            <Stat><dt>Due this week</dt><dd><strong>4</strong><small>Everything on track</small></dd></Stat>
            <Stat><dt>Completed</dt><dd><strong>28</strong><small>This quarter</small></dd></Stat>
          </StatGrid>
          <div className="section-title"><h2>Recent projects</h2><span>Updated today</span></div>
          <div className="project-list">
            {[
              ["Website refresh", "Design · 8 tasks remaining", "In progress", "2 hours ago"],
              ["Mobile app", "Engineering · 14 tasks remaining", "In progress", "4 hours ago"],
              ["Customer onboarding", "Product · Ready for review", "Review", "Yesterday"],
            ].map(([name, note, status, when]) => (
              <div key={name} className="project-row"><div><strong>{name}</strong><p>{note}</p></div><Badge>{status}</Badge><time>{when}</time></div>
            ))}
          </div>
          <div className="reference">
            <p>Existing mica controls, for visual reference</p>
            <button type="button" id="reference-button" onClick={() => setFeedback("Default mica button.")}>Default</button>
            <button type="button" disabled>Disabled</button>
            <Badge>Badge</Badge>
            <label><input type="checkbox" defaultChecked /> Notifications</label>
          </div>
          <p id="feedback" role="status" style={{ marginBlockStart: "var(--space-md)", color: "var(--color-text-muted)", fontSize: ".875rem" }}>{feedback}</p>
        </main>
      </SidebarMain>
    </>
  );
}

const hide = (event: MouseEvent<HTMLElement>) => (event.currentTarget.closest("[popover]") as HTMLElement).hidePopover();

/** A popover menu placed next to the button that opened it. */
function ChoicePopover({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  const place = (pop: HTMLElement) => {
    if (!pop.matches(":popover-open")) return;
    const r = document.querySelector(`[popovertarget="${id}"]`)!.getBoundingClientRect();
    const h = pop.getBoundingClientRect().height;
    pop.style.setProperty("--left", `${Math.max(8, Math.min(r.left, innerWidth - 232))}px`);
    pop.style.setProperty("--top", `${innerHeight - r.bottom > h + 8 ? r.bottom + 8 : Math.max(8, r.top - h - 8)}px`);
  };
  return (
    <div popover="" id={id} className="choice-popover" onToggle={(e) => place(e.currentTarget)}>
      <p>{heading}</p>
      {children}
    </div>
  );
}

function App() {
  const options = usePreview(preview, serverOptions);
  useEffect(() => { if (options.scheme) document.documentElement.style.colorScheme = options.scheme === "dark" ? "dark" : "light"; }, [options.scheme]);
  return (
    <SidebarLayout variant={options.variant === "inset" ? "inset" : "docked"} collapse="icon" sidebarId="sidebar">
      <Workspace />
    </SidebarLayout>
  );
}

export default { app: App };
