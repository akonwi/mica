import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { BottomNav, Button } from "@akonwi/mica/react";
import { previewChannel, usePreview } from "../demo";

// The docs page drives this preview (text-only, a disabled destination,
// the color scheme); ?text starts it text-only.
type Options = { text?: boolean; disabled?: boolean; scheme?: string };
const preview = previewChannel<Options>("bottom-preview", () => ({ text: new URLSearchParams(location.search).has("text") }));
const serverOptions: Options = {};

const svg = { "data-bottom-icon": "", "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5" } as const;
const destinations: { id: string; title: string; icon: ReactNode; label?: string }[] = [
  { id: "home", title: "Home", icon: <svg {...svg} strokeLinejoin="round"><path d="m3 10 9-7 9 7v11h-6v-8H9v8H3z" /></svg> },
  { id: "projects", title: "Projects", icon: <svg {...svg} strokeLinejoin="round"><path d="M3 6h7l2 3h9v12H3z" /><path d="M3 6V3h7l2 3h7v3" /></svg> },
  { id: "inbox", title: "Inbox", label: "Inbox, 3 unread", icon: <svg {...svg} strokeLinejoin="round"><path d="M3 4h18v16H3z" /><path d="M3 13h5l2 3h4l2-3h5" /></svg> },
  { id: "settings", title: "Settings", icon: <svg {...svg} strokeLinecap="round"><path d="M4 7h16M4 17h16" /><path d="M9 4v6M15 14v6" /></svg> },
];
const projects = [
  ["Website refresh", "A sharper home for our next chapter.", "Design", "8 of 12 tasks"],
  ["Mobile app", "A workspace that goes with you.", "Development", "14 of 20 tasks"],
  ["Customer onboarding", "Make the first week feel effortless.", "Operations", "3 of 8 tasks"],
  ["Autumn launch", "Getting the details ready.", "Marketing", "5 of 16 tasks"],
];

function App() {
  const options = usePreview(preview, serverOptions);
  const [current, setCurrent] = useState("Projects");
  const [drafts, setDrafts] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { document.documentElement.style.colorScheme = options.scheme || "light dark"; }, [options.scheme]);

  const go = (title: string) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setCurrent(title);
    heading.current!.focus();
  };

  return (
    <div className="app">
      <header>
        <a data-destination="projects" href="#content">Fieldwork</a>
        <span className="avatar" aria-label="Alex Morgan">AM</span>
      </header>
      <main id="content">
        <h1 tabIndex={-1} ref={heading}>{current}</h1>
        <p className="lead">{current === "Projects" ? "A clear view of the work in motion." : `Your ${current.toLowerCase()}, all in one place.`}</p>
        <Button variant="primary" size="small" type="button" id="new-project" onClick={() => setDrafts((n) => n + 1)}>New project</Button>
        <div className="section-heading">
          <h2>In progress</h2>
          <a href="#content">View all</a>
        </div>
        <div id="projects">
          {Array.from({ length: drafts }, (_, i) => (
            <a key={`draft-${drafts - i}`} className="project" href="#content"><strong>Untitled project</strong><small>Ready for your next idea.</small></a>
          ))}
          {projects.map(([name, note, team, tasks]) => (
            <a key={name} className="project" href="#content">
              <strong>{name}</strong>
              <small>{note}</small>
              <span className="meta"><span>{team}</span><span>{tasks}</span></span>
            </a>
          ))}
        </div>
        <p className="note">You’re up to date. Changes are saved automatically.</p>
      </main>
      <BottomNav aria-label="Primary">
        {destinations.map(({ id, title, icon, label }) => {
          const disabled = id === "settings" && options.disabled;
          return (
            <a
              key={id}
              data-destination={id}
              href={disabled ? undefined : "#content"}
              aria-disabled={disabled ? "true" : undefined}
              aria-label={label}
              aria-current={current === title ? "page" : undefined}
              onClick={disabled ? undefined : go(title)}
            >
              {!options.text && (
                <span className="icon-wrap">
                  {icon}
                  {id === "inbox" && <span className="badge" aria-hidden="true">3</span>}
                </span>
              )}
              {id === "inbox"
                ? <span>Inbox <span className="text-badge" hidden={!options.text} aria-hidden="true">3</span></span>
                : <span>{title}</span>}
            </a>
          );
        })}
      </BottomNav>
    </div>
  );
}

export default { app: App };
