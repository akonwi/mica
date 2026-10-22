import { Menu, MenuBack, Popover, PopoverTrigger } from "@akonwi/mica/react";

// Links are written for docs/react/.
export default {
  example: (
    <Popover id="actions">
      <PopoverTrigger>More actions</PopoverTrigger>
      <Menu aria-label="Example actions">
        <a href="command.html"><span>Command palette docs</span></a>
        <Popover id="destinations">
          <PopoverTrigger><span>More documentation</span><span aria-hidden="true">›</span></PopoverTrigger>
          <Menu aria-label="More documentation">
            <MenuBack>← Back</MenuBack>
            <a href="popover.html">Native popovers</a>
            <a href="dialog.html">Dialogs</a>
          </Menu>
        </Popover>
        <hr />
        <button disabled>Download original</button>
      </Menu>
    </Popover>
  ),
};
