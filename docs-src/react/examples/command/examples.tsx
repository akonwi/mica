import { useEffect, useRef, useState, type RefObject } from "react";
import {
  Button,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPalette,
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@akonwi/mica/react";

// Application-owned dialog opening and sample actions. Links are written
// for docs/react/examples/ (the theme builder is HTML-only).
type Palette = HTMLElement & { refresh(): void };
const outward = <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 17 17 7M7 7h10v10" /></svg>;

function Commands({ id, palette, compact, dividers, run }: { id: string; palette: RefObject<Palette | null>; compact: boolean; dividers: boolean; run(value: string): void }) {
  return (
    <CommandPalette id={id} ref={palette} data-compact={compact ? "" : undefined}>
      <header><CommandInput type="text" aria-label="Find a command" placeholder="Find a command…" autoComplete="off" spellCheck="false" /></header>
      <CommandList dividers={dividers} aria-label="Commands">
        <CommandGroup>
          <h3>Go to</h3>
          <CommandItem as="a" href="../../theme-builder.html" keywords="colors appearance radius"><span>Theme builder<small>Make Mica your own.</small></span>{outward}</CommandItem>
          <CommandItem as="a" href="../list.html" keywords="collection rows feed"><span>Lists<small>Collections with a lighter touch.</small></span>{outward}</CommandItem>
        </CommandGroup>
        <CommandGroup>
          <h3>Workspace</h3>
          <CommandItem data-value="create" keywords="add new project" onClick={() => run("create")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <span>Create project</span><kbd>N</kbd>
          </CommandItem>
          <CommandItem data-value="copy" keywords="clipboard url" onClick={() => run("copy")}><span>Copy page link</span></CommandItem>
          <CommandItem disabled><span>Invite people<small>Only workspace owners can invite.</small></span></CommandItem>
        </CommandGroup>
        <CommandGroup>
          <h3>Preferences</h3>
          <CommandItem data-value="notifications" keywords="alerts mute" onClick={() => run("notifications")}><span>Pause notifications<small>For the next hour.</small></span></CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandEmpty>No matching commands.</CommandEmpty>
      <footer>↑ ↓ to move · Enter to run</footer>
    </CommandPalette>
  );
}

function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [dividers, setDividers] = useState(true);
  const [activity, setActivity] = useState("Actions in this demo stay local.");
  const inline = useRef<Palette>(null);
  const copy = useRef<Palette>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const projectName = useRef<HTMLInputElement>(null);
  const createDialog = useRef<HTMLDialogElement>(null);
  const opened = useRef(false);

  const clear = (palette: Palette) => { palette.querySelector("input")!.value = ""; palette.refresh(); };
  // Opening starts from an empty query, focused; closing returns to Open.
  useEffect(() => {
    if (paletteOpen) { clear(copy.current!); copy.current!.querySelector("input")!.focus(); }
    else if (opened.current) opener.current!.focus();
    opened.current = paletteOpen;
  }, [paletteOpen]);
  useEffect(() => { if (createOpen) projectName.current!.focus(); }, [createOpen]);
  // ⌘K / Ctrl+K toggles the palette, except over the create dialog.
  const createOpenNow = useRef(createOpen);
  createOpenNow.current = createOpen;
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !createOpenNow.current) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  const run = async (value: string) => {
    setPaletteOpen(false);
    if (value === "create") setCreateOpen(true);
    if (value === "notifications") setActivity("Notifications paused in this demo.");
    if (value === "copy") {
      try { await navigator.clipboard.writeText(location.href); setActivity("Page link copied."); }
      catch { setActivity("Copy this page’s address from your browser."); }
    }
  };
  const props = { compact, dividers, run };

  return (
    <main>
      <p className="eyebrow">Mica / command example</p>
      <h1>A place to find and do.</h1>
      <p className="lead">One command surface, inline or inside a native dialog. Quiet groups, descriptive rows, and keyboard selection.</p>
      <Dialog id="palette" open={paletteOpen} onOpenChange={setPaletteOpen}>
        <div className="toolbar">
          <DialogTrigger id="open" data-variant="primary" ref={opener}>Open command palette <kbd>⌘ K</kbd></DialogTrigger>
          <button id="reset" onClick={() => { clear(inline.current!); clear(copy.current!); setActivity("Actions in this demo stay local."); }}>Reset demo</button>
          <label><input type="checkbox" id="compact" checked={compact} onChange={(e) => setCompact(e.target.checked)} /> Compact rows</label>
          <label><input type="checkbox" id="dividers" checked={dividers} onChange={(e) => setDividers(e.target.checked)} /> Group dividers</label>
          <label>Appearance <select data-appearance="" defaultValue="system"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        </div>
        <div className="grid">
          <section aria-labelledby="inline-title">
            <h2 id="inline-title" className="eyebrow">Inline command surface</h2>
            <Commands id="inline-command" palette={inline} {...props} />
            <p id="activity" role="status">{activity}</p>
          </section>
          <section className="notes">
            <h2>Command markup</h2>
            <pre><code>{"<m-command-palette>\n  <header>\n    <input data-command-input\n      aria-label=\"Find a command\" hidden>\n  </header>\n  <m-command-list dividers aria-label=\"Commands\">\n    <m-command-group>\n      <h3>Workspace</h3>\n      <button data-command-item\n        data-keywords=\"add new\">\n        Create project\n      </button>\n      <a data-command-item href=\"/settings\">\n        Settings\n      </a>\n    </m-command-group>\n  </m-command-list>\n  <p data-command-empty hidden>\n    No matching commands.\n  </p>\n</m-command-palette>"}</code></pre>
            <h2>Small, explicit responsibilities</h2>
            <p><code>command.js</code> enhances authored markup with filtering, grouped results, disabled-item skipping, and active-descendant keyboard navigation. Enter activates the original button or link.</p>
            <p><code>filter="manual"</code> leaves matching and result rendering to the application—for indexed docs search or remote results. The component still owns keyboard selection.</p>
            <p>A native <code>&lt;dialog&gt;</code> adds the palette presentation. The application owns opening shortcuts and actions. Shortcut labels and icons are optional authored content; labels do not register hotkeys.</p>
            <p>Without the enhancement, links and buttons remain usable. The search input is revealed when filtering is ready.</p>
          </section>
        </div>
        <DialogContent closedby="any" aria-label="Command palette">
          <Commands id="dialog-command" palette={copy} {...props} />
        </DialogContent>
      </Dialog>
      <Dialog id="create" open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent aria-labelledby="create-title" ref={createDialog}
          onClose={() => { if (createDialog.current!.returnValue === "create") setActivity(`Created “${projectName.current!.value}” in this demo.`); }}>
          <form method="dialog">
            <h2 id="create-title">Create project</h2>
            <label>Project name<input id="project-name" ref={projectName} required /></label>
            <p><Button variant="primary" value="create">Create</Button> <button value="cancel" formNoValidate>Cancel</button></p>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default { app: App };
