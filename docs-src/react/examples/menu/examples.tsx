import { useRef, useState, type MouseEvent } from "react";
import { Button, ContextMenuTarget, Dialog, DialogContent, Menu, MenuBack, MenuHeading, Popover, PopoverTrigger } from "@akonwi/mica/react";

const icon = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d={d} /></svg>;

function App() {
  const [icons, setIcons] = useState(true);
  const [fileName, setFileName] = useState("Brand guidelines.pdf");
  const [status, setStatus] = useState("Actions in this example stay local.");
  const [renaming, setRenaming] = useState(false);
  const renameDialog = useRef<HTMLDialogElement>(null);
  const renameInput = useRef<HTMLInputElement>(null);
  const more = useRef<HTMLButtonElement>(null);

  // Application click handlers own the actions. menu.js keeps a disabled
  // item focusable (aria-disabled) and stops its clicks before these run.
  const act = (action: string) => (event: MouseEvent<HTMLButtonElement>) => {
    const label = event.currentTarget.textContent!.trim();
    if (action === "rename") setRenaming(true);
    else setStatus(action === "assign" ? `Reassigned to ${label} in this demo.` : `${label} selected in this demo.`);
  };
  const renamed = () => {
    if (renameDialog.current!.returnValue === "save") {
      setFileName(renameInput.current!.value);
      setStatus("File renamed in this demo.");
    }
    more.current!.focus();
  };

  return (
    <main>
      <p className="instructions">MICA / ACTION MENU EXAMPLE</p>
      <h1>Small choices, close at hand.</h1>
      <p className="lead">The same menu from a button or a context action. One quiet surface, with a nested panel when the choice needs a little more room.</p>
      <div className="toolbar">
        <label>Appearance <select data-appearance="" defaultValue="system"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label><input id="icons" type="checkbox" checked={icons} onChange={(e) => setIcons(e.target.checked)} /> Show optional icons</label>
      </div>
      <Popover id="file-menu">
        <section className="stage" aria-label="Interactive file menu example">
          <ContextMenuTarget as="article" className="file" tabIndex={0} aria-label="Brand guidelines file">
            {icon("M5 3h9l5 5v13H5ZM14 3v6h5")}
            <div><strong id="file-name">{fileName}</strong><p>Design · Updated 2 hours ago</p></div>
            <PopoverTrigger id="more" ref={more} aria-label="More actions for Brand guidelines">More <span aria-hidden="true">⌄</span></PopoverTrigger>
          </ContextMenuTarget>
          <p className="instructions">Open More, right-click or long-press the file, or focus the row and press Shift+F10. Try Reassign for a submenu.</p>
          <p id="activity" role="status">{status}</p>
        </section>
        <Menu align="end" aria-label="File actions" className={icons ? undefined : "no-icons"}>
          <MenuHeading>Brand guidelines.pdf</MenuHeading>
          <button data-action="open" onClick={act("open")}>{icon("M14 3h7v7M21 3 10 14M10 5H3v16h16v-7")}<span>Open file</span></button>
          <button data-action="rename" onClick={act("rename")}>{icon("m4 16 12-12 4 4L8 20H4ZM14 6l4 4")}<span>Rename…</span><kbd>F2</kbd></button>
          <button data-action="duplicate" onClick={act("duplicate")}>{icon("M8 8h12v12H8ZM4 16V4h12")}<span>Duplicate</span></button>
          <hr />
          <Popover id="people-menu">
            <PopoverTrigger id="reassign">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="9" cy="7" r="3" /><path d="M3 20v-3a6 6 0 0 1 12 0v3M17 8l4 4-4 4M15 12h6" /></svg>
              <span>Reassign</span><span aria-hidden="true">›</span>
            </PopoverTrigger>
            <Menu aria-label="Reassign to">
              <MenuBack><span>← Back</span></MenuBack>
              <MenuHeading>Reassign to</MenuHeading>
              {["Alex Morgan", "Sam Rivera", "Jordan Lee"].map((name) => (
                <button key={name} data-action="assign" onClick={act("assign")}><span>{name}</span></button>
              ))}
            </Menu>
          </Popover>
          <button disabled data-action="download" onClick={act("download")}><span>Download original</span></button>
          <hr />
          <Button data-action="remove" variant="danger" onClick={act("remove")}><span>Move to trash</span></Button>
        </Menu>
      </Popover>
      <Dialog id="rename-dialog" open={renaming} onOpenChange={setRenaming}>
        <DialogContent aria-labelledby="rename-title" ref={renameDialog} onClose={renamed}>
          <form method="dialog">
            <h2 id="rename-title">Rename file</h2>
            <label>File name<input id="rename-input" ref={renameInput} defaultValue="Brand guidelines.pdf" required /></label>
            <footer><Button value="save" variant="primary">Save</Button><button value="cancel" formNoValidate>Cancel</button></footer>
          </form>
        </DialogContent>
      </Dialog>
      <div className="notes">
        <section>
          <h2>Element design</h2>
          <p>Compact actions with a quiet active fill. Icons, section captions, separators, and shortcut hints are optional. Unavailable items stay discoverable but cannot run.</p>
          <p>Submenus open on click, Right Arrow, or a short pointer pause. Left Arrow returns; Escape closes one level. On mobile the nested panel occupies the parent’s space and provides Back.</p>
          <p>Arrow keys, Home/End, and typeahead move focus. Tab leaves the menu. Shortcut hints do not register application hotkeys.</p>
          <p><a href="https://www.w3.org/WAI/ARIA/apg/patterns/menubar/">Keyboard behavior follows the WAI-ARIA menu pattern.</a></p>
        </section>
        <section>
          <h2>API</h2>
          <pre><code>{"<button popovertarget=\"actions\">More</button>\n<m-menu id=\"actions\" popover align=\"end\"\n        aria-label=\"File actions\">\n  <button>Open file</button>\n  <button popovertarget=\"people\">\n    <span>Reassign</span> <span aria-hidden=\"true\">›</span>\n  </button>\n  <m-menu id=\"people\" popover aria-label=\"Reassign to\">\n    <button data-menu-back>Back</button>\n    <button>Alex Morgan</button>\n  </m-menu>\n  <hr>\n  <button disabled>Download original</button>\n</m-menu>\n\n<!-- Optional context invocation; retain the More button. -->\n<article tabindex=\"0\" data-context-menu=\"actions\">…</article>\n<script type=\"module\" src=\"menu.js\"></script>"}</code></pre>
          <p><code>menu.js</code> adds menu semantics, positioning, focus navigation, and context invocation. Application click handlers own actions and data; the element does not generate items. <code>align="start|end"</code> controls button placement, with viewport collision handling.</p>
          <p>Without enhancement, native popover buttons remain available through Tab. Context invocation is an enhancement. Items added or removed by the application are reconciled automatically.</p>
        </section>
      </div>
    </main>
  );
}

export default { app: App };
