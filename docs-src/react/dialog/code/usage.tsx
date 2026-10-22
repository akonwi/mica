import { Button, Dialog, DialogContent, DialogDismiss, DialogTrigger } from "@akonwi/mica/react";

export default (
  <Dialog id="confirm">
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent>
      <DialogDismiss aria-label="Close">✕</DialogDismiss>
      <header>
        <h2>Are you sure?</h2>
        <p>This cannot be undone.</p>
      </header>
      <p>Any body content.</p>
      <footer>
        <form method="dialog">
          <button>Cancel</button>
          <Button variant="primary" value="ok">Confirm</Button>
        </form>
      </footer>
    </DialogContent>
  </Dialog>
);

// parity: invoker buttons are type="button" so they never submit a surrounding form.
export const parity = { invokerType: true };
