import { Button, Dialog, DialogClose, DialogContent, DialogDismiss, DialogTrigger, DrawerContent, Field, HStack, VStack } from "@akonwi/mica/react";

const fields = [
  ["dd-name", "Project name", "name", "text"],
  ["dd-owner", "Owner", "owner", "text"],
  ["dd-email", "Contact email", "email", "email"],
  ["dd-team", "Team", "team", "text"],
  ["dd-location", "Location", "location", "text"],
  ["dd-reference", "Reference", "reference", "text"],
] as const;

export default {
  example: (
    <HStack gap="sm" wrap>
      <Dialog id="dd-modal">
        <DialogTrigger>Open modal</DialogTrigger>
        <DialogContent>
          <DialogDismiss aria-label="Close">✕</DialogDismiss>
          <header><h2>Confirm</h2><p>This is a description.</p></header>
          <p>Body content sits between header and footer.</p>
          <footer>
            <form method="dialog">
              <button>Cancel</button>
              <Button variant="primary" value="ok">Confirm</Button>
            </form>
          </footer>
        </DialogContent>
      </Dialog>
      <Dialog id="dd-drawer">
        <DialogTrigger>Open drawer</DialogTrigger>
        <DrawerContent>
          <DialogDismiss aria-label="Close">✕</DialogDismiss>
          <header><h2>Drawer</h2><p>The same native dialog dressed as a drawer.</p></header>
          <p>Body content; the footer pins to the bottom with stacked actions.</p>
          <footer>
            <DialogClose data-variant="primary">Save changes</DialogClose>
            <DialogClose>Cancel</DialogClose>
          </footer>
        </DrawerContent>
      </Dialog>
    </HStack>
  ),
  "form-drawer": (
    <Dialog id="dd-form">
      <DialogTrigger>Open form drawer</DialogTrigger>
      <DrawerContent aria-labelledby="dd-form-title">
        {/* Focus the static title on open so Safari does not open the keyboard. */}
        <header><h2 id="dd-form-title" tabIndex={-1} autoFocus style={{ outline: "none" }}>Project details</h2></header>
        <form id="dd-project" method="dialog">
          <VStack gap="md">
            {fields.map(([id, label, name, type]) => (
              <Field key={id}><label htmlFor={id}>{label}</label><input id={id} name={name} type={type} /></Field>
            ))}
            <Field><label htmlFor="dd-notes">Notes</label><textarea id="dd-notes" name="notes" rows={4} /></Field>
          </VStack>
        </form>
        <footer>
          <Button variant="primary" type="submit" form="dd-project">Save changes</Button>
          <DialogClose>Cancel</DialogClose>
        </footer>
      </DrawerContent>
    </Dialog>
  ),
};
