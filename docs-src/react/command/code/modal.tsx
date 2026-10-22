import { CommandPalette, Dialog, DialogContent, DialogTrigger } from "@akonwi/mica/react";

// A <DialogTrigger> anywhere inside <Dialog> opens it; no script needed:
//   <DialogTrigger>Commands</DialogTrigger>
export default (
  <Dialog>
    <DialogContent closedby="any" aria-label="Commands">
      <CommandPalette>…</CommandPalette>
    </DialogContent>
  </Dialog>
);

// parity: <Dialog> generates the dialog's id for its triggers.
export const parity = { names: ["id"] };
