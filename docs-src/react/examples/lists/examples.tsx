import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { Avatar, Button, List, ListActions, ListBody, ListDescription, ListLeading, ListMeta, ListTitle, ListTrailing } from "@akonwi/mica/react";
import { useBodyFlag, useDarkToggle } from "../demo";

type Note = { id: number; body: string; time: string; edited?: boolean };
const initial: Note[] = [
  { id: 1, body: "@Jamie Reed kept finding space behind the right back. The early diagonal pass was on more often than we used it.", time: "Today, 4:42 PM" },
  { id: 2, body: "The press improved after the break. The midfield stepped higher together instead of leaving the striker isolated.\n\nWorth comparing the first 15 minutes of each half.", time: "Today, 4:35 PM", edited: true },
  { id: 3, body: "Watch the second-ball positioning on corners.", time: "Today, 3:18 PM" },
];

/** Player mentions stay links when displayed. */
function NoteText({ body, preview }: { body: string; preview: (title: string) => void }) {
  const parts = body.split("@Jamie Reed");
  return (
    <p>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <a href="#preview" className="mention" onClick={(e) => { e.preventDefault(); preview("Jamie Reed"); }}>@Jamie Reed</a>}
          {part}
        </Fragment>
      ))}
    </p>
  );
}

function Editor({ note, onSave, onCancel }: { note: Note | null; onSave: (body: string) => void; onCancel: () => void }) {
  const text = useRef<HTMLTextAreaElement>(null);
  useEffect(() => text.current?.focus(), []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const body = text.current!.value.trim();
    if (body) onSave(body);
  };
  return (
    <form className="editor" onSubmit={submit}>
      <label htmlFor="note-text">{note ? "Edit note" : "New note"}</label>
      <textarea ref={text} id="note-text" required maxLength={2000} defaultValue={note?.body ?? ""} />
      <p>Plain-text sample editor; player mentions remain links when displayed.</p>
      <footer><button type="button" onClick={onCancel}>Cancel</button><Button variant="primary">{note ? "Save changes" : "Add note"}</Button></footer>
    </form>
  );
}

function App() {
  const dark = useDarkToggle();
  const [narrow, setNarrow] = useBodyFlag("data-narrow");
  const [plain, setPlain] = useState(false);
  const [notes, setNotes] = useState(initial);
  const [editing, setEditing] = useState<number | null>(null); // 0: a new note
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [access, setAccess] = useState("Can edit");
  const [status, setStatus] = useState("");
  const [previewing, setPreviewing] = useState("Preview");
  const refocus = useRef<string | null>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const dividers = plain ? "none" : undefined;
  useEffect(() => {
    if (!refocus.current) return;
    (document.querySelector<HTMLElement>(refocus.current) ?? document.querySelector<HTMLElement>("#add"))?.focus();
    refocus.current = null;
  });
  const preview = (title: string) => { setPreviewing(title); previewDialog.current!.showModal(); };
  const save = (body: string) => {
    const id = editing === 0 ? Math.max(0, ...notes.map((n) => n.id)) + 1 : editing!;
    setNotes((all) => (editing === 0 ? [{ id, body, time: "Just now" }, ...all] : all.map((n) => (n.id === id ? { ...n, body, edited: true } : n))));
    setEditing(null);
    refocus.current = `[data-edit="${id}"]`;
    setStatus("Note saved.");
  };
  const cancel = () => { refocus.current = `[data-edit="${editing}"]`; setEditing(null); };
  return (
    <main>
      <p className="eyebrow">MICA / LISTS</p>
      <h1>One collection. Less chrome.</h1>
      <p className="intro">A list can separate its entries without making every entry a card. Start with the content, add a quiet metadata line, and leave the actions within reach.</p>
      <div className="controls">
        <label><input id="dark" type="checkbox" {...dark} /> Dark theme</label>
        <label><input id="narrow" type="checkbox" checked={narrow} onChange={(e) => setNarrow(e.target.checked)} /> Mobile width</label>
        <label>Treatment <select id="treatment" value={plain ? "spacing" : "dividers"} onChange={(e) => setPlain(e.target.value === "spacing")}>
            <option value="dividers">Dividers (default)</option>
            <option value="spacing">No dividers</option>
          </select></label>
      </div>
      <div className="fixture">
        <strong>Northbridge 2 – 1 Riverside</strong>
        <small>Example fixture · Sample observations, not account data</small>
      </div>
      <div className="comparison">
        <section>
          <h2>Notes</h2>
          <p className="description">One surface, no item boxes. Content and metadata share a row; only entries are separated.</p>
          <div className="proposed">
            <div className="notes-heading">
              <h3>My notes <small>Private</small></h3>
              <button id="add" disabled={editing !== null} onClick={() => setEditing(0)}>Add note</button>
            </div>
            <div id="new-editor">{editing === 0 && <Editor note={null} onSave={save} onCancel={cancel} />}</div>
            <List ordered id="notes" dividers={dividers}>
              {notes.map((n) => (
                <li key={n.id}>
                  {editing === n.id ? <Editor note={n} onSave={save} onCancel={cancel} /> : (
                    <ListBody>
                      <NoteText body={n.body} preview={preview} />
                      <ListMeta>
                        <span><time>{n.time}</time>{n.edited ? " · Edited" : ""}</span>
                        <ListActions>
                          <button data-edit={n.id} aria-label={`Edit note from ${n.time}`} onClick={() => setEditing(n.id)}>Edit</button>
                          <button aria-label={`Delete note from ${n.time}`} onClick={() => { setPendingDelete(n.id); deleteDialog.current!.showModal(); }}>Delete</button>
                        </ListActions>
                      </ListMeta>
                    </ListBody>
                  )}
                </li>
              ))}
            </List>
            <p className="empty" id="empty" hidden={notes.length > 0 || editing !== null}>No notes yet. Add an observation about this fixture.</p>
          </div>
        </section>
      </div>
      <section className="patterns">
        <h2>The same anatomy beyond notes</h2>
        <p className="description">An optional leading visual, a flexible content area, and optional trailing information or actions. Each row keeps native links and buttons.</p>
        <div className="pattern-grid">
          <section>
            <h3>Match files</h3>
            <List dividers={dividers}>
              <li>
                <ListLeading as="span" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6" />
                  </svg>
                </ListLeading>
                <ListBody>
                  <ListTitle as="a" href="#preview" onClick={(e: { preventDefault(): void }) => { e.preventDefault(); preview("Opposition report"); }}>Opposition report</ListTitle>
                  <ListDescription as="span">PDF · 2.4 MB · Updated today</ListDescription>
                </ListBody>
                <ListTrailing as="span">↗<span data-visually-hidden="">Open report</span></ListTrailing>
              </li>
              <li>
                <ListLeading as="span" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="5" width="18" height="14" />
                    <path d="m10 9 5 3-5 3z" />
                  </svg>
                </ListLeading>
                <ListBody>
                  <ListTitle as="a" href="#preview" onClick={(e: { preventDefault(): void }) => { e.preventDefault(); preview("Second-half clips"); }}>Second-half clips</ListTitle>
                  <ListDescription as="span">Video · 8 clips</ListDescription>
                </ListBody>
                <ListTrailing as="span">↗<span data-visually-hidden="">Open clips</span></ListTrailing>
              </li>
            </List>
          </section>
          <section>
            <h3>Shared with</h3>
            <List dividers={dividers}>
              <li>
                <Avatar data-list-leading="" aria-hidden="true">JR</Avatar>
                <ListBody>
                  <ListTitle as="span">Jamie Reed</ListTitle>
                  <ListDescription as="span">jamie@example.com</ListDescription>
                </ListBody>
                <ListTrailing as="span">Owner</ListTrailing>
              </li>
              <li>
                <Avatar data-list-leading="" aria-hidden="true">AL</Avatar>
                <ListBody>
                  <ListTitle as="span">Alex Lane</ListTitle>
                  <ListDescription as="span">alex@example.com</ListDescription>
                </ListBody>
                <ListTrailing>
                  <Button size="small" onClick={() => { setAccess((a) => (a === "Can edit" ? "Can view" : "Can edit")); setStatus("Example access updated."); }}>{access}</Button>
                </ListTrailing>
              </li>
            </List>
          </section>
        </div>
        <p className="anatomy">API: native <code>ul/ol[data-list]</code> with <code>li</code> children and optional <code>data-list-leading</code>, <code>data-list-body</code>, <code>data-list-meta</code>, and <code>data-list-trailing</code> parts. Inset dividers separate entries by default. Set <code>data-dividers="none"</code> on an individual list to hide them without changing row spacing. The containing surface owns any outer border; the list adds no hover fill, icon, selection behavior, or row-wide click target.</p>
        <pre tabIndex={0} aria-label="List divider API"><code>{"<ul data-list role=\"list\">…</ul>\n<ul data-list data-dividers=\"none\" role=\"list\">…</ul>"}</code></pre>
      </section>
      <p id="status" role="status" className="caption">{status}</p>
      <div className="reference">
        <span className="caption">Current Mica controls</span>
        <Button variant="primary">Primary</Button>
        <button>Default</button>
        <button disabled>Disabled</button>
        <a href="#notes">Link</a>
      </div>
      <dialog ref={deleteDialog} id="delete-dialog" aria-labelledby="delete-title">
        <h2 id="delete-title">Delete this note?</h2>
        <p>This removes the note from this local example.</p>
        <footer>
          <button id="cancel-delete" onClick={() => deleteDialog.current!.close()}>Cancel</button>
          <Button variant="danger" id="confirm-delete" onClick={() => {
            setNotes((all) => all.filter((n) => n.id !== pendingDelete));
            deleteDialog.current!.close();
            refocus.current = "#add";
            setStatus("Note deleted.");
          }}>Delete note</Button>
        </footer>
      </dialog>
      <dialog ref={previewDialog} id="preview" aria-labelledby="preview-title">
        <h2 id="preview-title">{previewing}</h2>
        <p>Example destination. Your application owns navigation and file access.</p>
        <form method="dialog">
          <button>Close</button>
        </form>
      </dialog>
    </main>
  );
}

export default { app: App };
