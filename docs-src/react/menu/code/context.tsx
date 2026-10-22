import { ContextMenuTarget, Popover, PopoverTrigger } from "@akonwi/mica/react";

// Inside the menu's <Popover>, next to its <Menu>.
export default (
  <Popover id="actions">
    <ContextMenuTarget as="article" tabIndex={0} aria-label="Project file">
      …
      <PopoverTrigger>More</PopoverTrigger>
    </ContextMenuTarget>
  </Popover>
);

// parity: the trigger is type="button" (in a form it would submit it).
export const parity = { invokerType: true };
