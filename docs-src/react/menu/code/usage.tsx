import { Menu, MenuBack, Popover, PopoverTrigger } from "@akonwi/mica/react";

// <Menu> loads menu.js on the client. A submenu is a nested <Popover>.
export default (
  <Popover id="actions">
    <PopoverTrigger>More</PopoverTrigger>
    <Menu align="end" aria-label="File actions">
      <button type="button">Open file</button>
      <Popover id="people">
        <PopoverTrigger>
          <span>Reassign</span><span aria-hidden="true">›</span>
        </PopoverTrigger>
        <Menu aria-label="Reassign to">
          <MenuBack>← Back</MenuBack>
          <button type="button">Alex Morgan</button>
        </Menu>
      </Popover>
      <hr />
      <button disabled>Download original</button>
    </Menu>
  </Popover>
);

// parity: triggers and Back are type="button" (in a form they'd submit it).
export const parity = { pairs: ['type="button"'] };
