import { Popover, PopoverClose, PopoverMenu, PopoverTrigger } from "@akonwi/mica/react";

export default (
  <>
    <Popover id="menu">
      <PopoverTrigger>Menu</PopoverTrigger>

      <PopoverMenu>
        <PopoverClose>Edit</PopoverClose>
        <PopoverClose>Duplicate</PopoverClose>
        <hr />
        <PopoverClose data-variant="danger">Delete</PopoverClose>
      </PopoverMenu>
    </Popover>

    {/* data-tip is a plain attribute: no component */}
    <button data-tip="Saved" aria-label="Saved">Hover me</button>
  </>
);

// parity: invoker buttons are type="button" so they never submit a surrounding form.
export const parity = { invokerType: true };
