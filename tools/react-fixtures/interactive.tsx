// Interactive fixture for tools/react-browser-check.tsx (/interactive).
// Every state callback logs to window.__log so the check can assert exactly
// which changes were reported, and nothing more.
import { useState } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionSummary,
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDismiss,
  DialogTrigger,
  DrawerContent,
  Field,
  FieldError,
  Popover,
  PopoverClose,
  PopoverMenu,
  PopoverTrigger,
  Segmented,
  SegmentedOption,
} from "@akonwi/mica/react";

const log = (entry: string) => {
  if (typeof window !== "undefined") ((window as any).__log ??= []).push(entry);
};

export function Interactive() {
  const [controlled, setControlled] = useState(false);
  const [reject, setReject] = useState(false);
  const [pop, setPop] = useState(false);
  const [view, setView] = useState("list");
  const [section, setSection] = useState<string | null>("y");
  return (
    <main>
      {/* Uncontrolled dialog: native trigger, Esc, form method=dialog. */}
      <Dialog onOpenChange={(o) => log(`plain:${o}`)}>
        <DialogTrigger id="plain-trigger">Open plain</DialogTrigger>
        <DialogContent data-testid="plain" onClose={() => log("plain-close-event")}>
          <DialogDismiss aria-label="Close">✕</DialogDismiss>
          <header><h2>Plain</h2></header>
          <p>Body</p>
          <footer>
            <form method="dialog"><button id="plain-cancel">Cancel</button></form>
          </footer>
        </DialogContent>
      </Dialog>

      {/* Controlled dialog; `reject` keeps it open whatever the user does. */}
      <Dialog
        id="ctl"
        open={controlled}
        onOpenChange={(o) => {
          log(`ctl:${o}`);
          if (!reject || o) setControlled(o);
        }}
      >
        <DialogContent>
          <p id="ctl-state">{controlled ? "open" : "closed"}</p>
          <DialogClose id="ctl-close">Close</DialogClose>
          {/* inside: a modal makes the rest of the page inert */}
          <button id="ctl-accept" type="button" onClick={() => { setReject(false); setControlled(false); }}>Accept</button>
            </DialogContent>
      </Dialog>
      <button id="ctl-open" type="button" onClick={() => setControlled(true)}>Open controlled</button>
      <button id="ctl-reject" type="button" onClick={() => setReject(true)}>Reject closes</button>

      <Dialog id="drawer">
        <DialogTrigger id="drawer-trigger">Open drawer</DialogTrigger>
        <DrawerContent><header><h2>Drawer</h2></header><p>Sheet</p></DrawerContent>
      </Dialog>

      <Popover id="pop" open={pop} onOpenChange={(o) => { log(`pop:${o}`); setPop(o); }}>
        <PopoverTrigger id="pop-trigger">Menu</PopoverTrigger>
        <PopoverMenu>
          <PopoverClose id="pop-edit">Edit</PopoverClose>
        </PopoverMenu>
      </Popover>
      <p id="pop-state">{pop ? "open" : "closed"}</p>

      <Accordion exclusive>
        <AccordionItem id="acc-a" onOpenChange={(o) => log(`a:${o}`)}>
          <AccordionSummary>A</AccordionSummary><p>Alpha</p>
        </AccordionItem>
        <AccordionItem id="acc-b" defaultOpen onOpenChange={(o) => log(`b:${o}`)}>
          <AccordionSummary>B</AccordionSummary><p>Beta</p>
        </AccordionItem>
      </Accordion>

      {/* Exclusive group controlled on the Accordion: items can't fight. */}
      <Accordion exclusive value={section} onValueChange={(v) => { log(`section:${v}`); setSection(v); }}>
        <AccordionItem id="sec-x" value="x"><AccordionSummary>X</AccordionSummary><p>Ex</p></AccordionItem>
        <AccordionItem id="sec-y" value="y"><AccordionSummary>Y</AccordionSummary><p>Why</p></AccordionItem>
      </Accordion>
      <p id="section-state">{String(section)}</p>

      <fieldset>
        <legend>View</legend>
        <Segmented name="view" value={view} onValueChange={(v) => { log(`view:${v}`); setView(v); }}>
          <SegmentedOption value="list">List</SegmentedOption>
          <SegmentedOption value="grid" id="seg-grid">Grid</SegmentedOption>
        </Segmented>
      </fieldset>
      <p id="view-state">{view}</p>

      <label><Checkbox id="mixed" indeterminate /> Select all</label>

      <form id="signup" onSubmit={(e) => { e.preventDefault(); log("submitted"); }}>
        <Field id="email-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required />
          <FieldError id="email-missing" match="value-missing">Email is required.</FieldError>
          <FieldError />
        </Field>
        <Button id="submit" variant="primary">Sign up</Button>
      </form>
    </main>
  );
}

/** /fight — two independently controlled items in one exclusive group, both
 * open: the browser can only honor one. The write guard must end the fight. */
export function Fight() {
  return (
    <Accordion exclusive>
      <AccordionItem id="f1" open onOpenChange={(o) => log(`f1:${o}`)}><AccordionSummary>1</AccordionSummary></AccordionItem>
      <AccordionItem id="f2" open onOpenChange={(o) => log(`f2:${o}`)}><AccordionSummary>2</AccordionSummary></AccordionItem>
    </Accordion>
  );
}
