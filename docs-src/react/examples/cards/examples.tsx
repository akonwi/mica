import { useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Button, Callout, CalloutBody, Card, CardBody, CardFooter, CardHeader, List, ListActions, ListBody, ListDescription, ListLeading, ListMeta, ListTitle, ListTrailing } from "@akonwi/mica/react";
import { useBodyFlag, useDarkToggle } from "../demo";

type Note = { id: number; body: string; time: string; linked?: boolean };
const MENTION = "@Jamie Reed";
const initial: Note[] = [
  { id: 1, body: `${MENTION} kept finding space behind the right back. The early diagonal pass was on more often than we used it.`, time: "Today, 4:42 PM", linked: true },
  { id: 2, body: "The press improved after the break. The midfield stepped higher together instead of leaving the striker isolated.", time: "Today, 4:35 PM · Edited" },
  { id: 3, body: "Watch the second-ball positioning on corners.", time: "Today, 3:18 PM" },
];

function App() {
  const dark = useDarkToggle();
  const [narrow, setNarrow] = useBodyFlag("data-narrow");
  const [borderless, setBorderless] = useBodyFlag("data-borderless");
  const [noDividers, setNoDividers] = useBodyFlag("data-no-dividers");
  const [notes, setNotes] = useState(initial);
  const [editing, setEditing] = useState<Note | null>(null); // null: adding
  const [detail, setDetail] = useState("Details");
  const [status, setStatus] = useState("");
  const editor = useRef<HTMLDialogElement>(null);
  const detailDialog = useRef<HTMLDialogElement>(null);
  const noteBody = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(initial.length + 1);
  const show = (title: string) => (event: MouseEvent) => { event.preventDefault(); setDetail(title); detailDialog.current!.showModal(); };
  const edit = (note: Note | null) => { setEditing(note); noteBody.current!.value = note?.body ?? ""; editor.current!.showModal(); };
  const add = (body: string) => setNotes((all) => [{ id: nextId.current++, body, time: "Just now" }, ...all]);
  const saveEdit = (event: FormEvent) => {
    event.preventDefault();
    const body = noteBody.current!.value;
    if (editing) setNotes((all) => all.map((n) => (n.id === editing.id ? { ...n, body, linked: false } : n)));
    else add(body);
    editor.current!.close();
    setStatus("Note saved in this example.");
  };
  const saveForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    add(`${data.get("title")} — ${data.get("body")}`);
    event.currentTarget.reset();
    setStatus("Observation added to My notes.");
  };
  return (
    <main>
      <p className="eyebrow">MICA / CARD + LIST COMPOSITION</p>
      <h1>A shell for the content.</h1>
      <p className="intro">One border around a collection, rather than a border around every entry. The same card can hold a list, ordinary prose, or a form.</p>
      <div className="controls">
        <label><input id="dark" type="checkbox" {...dark} /> Dark theme</label>
        <label><input id="mobile" type="checkbox" checked={narrow} onChange={(e) => setNarrow(e.target.checked)} /> Mobile width</label>
        <label><input id="border" type="checkbox" checked={!borderless} onChange={(e) => setBorderless(!e.target.checked)} /> Card border &amp; surface</label>
        <label><input id="dividers" type="checkbox" checked={!noDividers} onChange={(e) => setNoDividers(!e.target.checked)} /> Section dividers</label>
      </div>
      <div className="grid">
        <section className="example">
          <h2>01 / Notes in a card</h2>
          <p>The header and list content align. Rows supply their own spacing.</p>
          <Card>
            <CardHeader>
              <div>
                <h3>My notes</h3>
                <p>Private · Northbridge vs Riverside</p>
              </div>
              <button id="add-note" onClick={() => edit(null)}>Add note</button>
            </CardHeader>
            <CardBody flush divider>
              <List ordered id="notes">
                {notes.map((note) => (
                  <li key={note.id}>
                    <ListBody>
                      <p>{note.linked ? <><a className="mention" href="#player" onClick={show("Jamie Reed")}>{MENTION}</a>{note.body.slice(MENTION.length)}</> : note.body}</p>
                      <ListMeta>
                        <span>{note.time}</span>
                        <ListActions>
                          <button onClick={() => edit(note)}>Edit</button>
                        </ListActions>
                      </ListMeta>
                    </ListBody>
                  </li>
                ))}
              </List>
            </CardBody>
          </Card>
        </section>
        <section className="example">
          <h2>02 / A collection with a footer</h2>
          <p>Navigation and supplementary information sit outside the rows.</p>
          <Card>
            <CardHeader>
              <div>
                <h3>Weekend predictions</h3>
                <p>12 members · Matchweek 4</p>
              </div>
              <a className="muted-link" href="#manage" onClick={show("Manage prediction group")}>Manage →</a>
            </CardHeader>
            <CardBody flush divider>
              <List ordered>
                <li>
                  <ListLeading as="span" aria-hidden="true">1</ListLeading>
                  <ListBody>
                    <ListTitle as="a" href="#jamie" onClick={show("Jamie Reed")}>Jamie Reed</ListTitle>
                    <ListDescription as="span">3 exact scores</ListDescription>
                  </ListBody>
                  <ListTrailing as="span">24 <span data-visually-hidden="">points</span></ListTrailing>
                </li>
                <li>
                  <ListLeading as="span" aria-hidden="true">2</ListLeading>
                  <ListBody>
                    <ListTitle as="a" href="#alex" onClick={show("Alex Lane")}>Alex Lane</ListTitle>
                    <ListDescription as="span">2 exact scores</ListDescription>
                  </ListBody>
                  <ListTrailing as="span">19 <span data-visually-hidden="">points</span></ListTrailing>
                </li>
                <li>
                  <ListLeading as="span" aria-hidden="true">3</ListLeading>
                  <ListBody>
                    <ListTitle as="a" href="#sam" onClick={show("Sam Morgan")}>Sam Morgan</ListTitle>
                    <ListDescription as="span">1 exact score</ListDescription>
                  </ListBody>
                  <ListTrailing as="span">16 <span data-visually-hidden="">points</span></ListTrailing>
                </li>
              </List>
            </CardBody>
            <CardFooter divider>
              <p>Updated after each final whistle</p>
              <a className="muted-link" href="#standings" onClick={show("Full standings")}>View standings →</a>
            </CardFooter>
          </Card>
        </section>
        <section className="example">
          <h2>03 / Padded prose</h2>
          <p>Readable content uses the padded body. Every section is optional.</p>
          <Card>
            <CardHeader>
              <div>
                <h3>Match observations</h3>
                <p>Northbridge 2 – 1 Riverside</p>
              </div>
            </CardHeader>
            <CardBody divider className="prose">
              <p>Northbridge’s strongest spell came immediately after half-time, when the midfield moved closer to the front line.</p>
              <p>Riverside still created chances from second balls. The result hides how evenly matched the sides were for long stretches.</p>
              <Callout>
                <CalloutBody>
                  <p>These are sample observations to demonstrate the layout.</p>
                </CalloutBody>
              </Callout>
            </CardBody>
            <CardFooter divider>
              <p>Last edited today</p>
              <div className="actions">
                <button onClick={show("Observation history")}>View history</button>
              </div>
            </CardFooter>
          </Card>
        </section>
        <section className="example">
          <h2>04 / A form with actions</h2>
          <p>The form owns submission; the card only supplies the structure.</p>
          <form id="note-form" onSubmit={saveForm}>
            <Card>
              <CardHeader>
                <div>
                  <h3>New observation</h3>
                  <p>Capture a thought while the match is fresh.</p>
                </div>
              </CardHeader>
              <CardBody divider className="form-body">
                <label>Title <input name="title" placeholder="A short summary" required /></label>
                <label>Note <textarea name="body" placeholder="What stood out?" required /></label>
              </CardBody>
              <CardFooter divider>
                <p>Only visible to you</p>
                <div className="actions">
                  <button type="reset">Reset</button>
                  <Button variant="primary">Save note</Button>
                </div>
              </CardFooter>
            </Card>
          </form>
        </section>
      </div>
      <Card className="bare">
        <CardBody>
          <strong>Body only</strong>
          <p>A short explanation doesn’t need a header, footer, or extra section border. This is the smallest useful card.</p>
        </CardBody>
      </Card>
      <section className="anatomy">
        <h2>Anatomy</h2>
        <pre tabIndex={0} aria-label="Card and list composition"><code>{"<m-card>\n  <m-card-header>…</m-card-header>\n  <m-card-body flush divider>\n    <ol data-list role=\"list\">…</ol>\n  </m-card-body>\n  <m-card-footer divider>…</m-card-footer>\n</m-card>"}</code></pre>
        <p><code>m-card-body</code> supplies padding for prose and fields. <code>m-card-body flush</code> leaves spacing to its contents. Section dividers are explicit. Headers, footers, and the outer card are independent of the list; cards add no click target, keyboard behavior, or semantic role.</p>
        <p>The card’s padding token also sets the list’s horizontal inset in this composition. That keeps headings and rows aligned without doubling the padding. List dividers stay inset and align with the row content. Try the card border and section-divider controls above to compare.</p>
        <p>
          <a href="lists.html">Standalone list example</a>
        </p>
      </section>
      <p id="status" role="status" className="caption">{status}</p>
      <div className="reference">
        <span className="caption">Current Mica controls</span>
        <Button variant="primary">Primary</Button>
        <button>Default</button>
        <button disabled>Disabled</button>
      </div>
      <dialog ref={editor} id="editor" aria-labelledby="editor-title">
        <h2 id="editor-title">{editing === null ? "Add note" : "Edit note"}</h2>
        <form id="edit-form" onSubmit={saveEdit}>
          <label htmlFor="note-body">Note</label>
          <textarea ref={noteBody} id="note-body" required />
          <footer>
            <button type="button" id="cancel" onClick={() => editor.current!.close()}>Cancel</button>
            <Button variant="primary">Save note</Button>
          </footer>
        </form>
      </dialog>
      <dialog ref={detailDialog} id="detail" aria-labelledby="detail-title">
        <h2 id="detail-title">{detail}</h2>
        <p>Example destination. Your application owns navigation and data.</p>
        <form method="dialog">
          <button>Close</button>
        </form>
      </dialog>
    </main>
  );
}

export default { app: App };
