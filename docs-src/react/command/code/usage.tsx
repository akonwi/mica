import { CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandPalette } from "@akonwi/mica/react";

// <CommandPalette> loads command.js on the client. Items are native buttons
// and links: give a button an onClick (from a client component).
export default (
  <CommandPalette>
    <header>
      <CommandInput aria-label="Find a command" />
    </header>
    <CommandList dividers aria-label="Commands">
      <CommandGroup>
        <h3>Workspace</h3>
        <CommandItem keywords="add new">
          <span>Create project<small>Start something new.</small></span>
        </CommandItem>
        <CommandItem as="a" href="/settings"><span>Settings</span></CommandItem>
      </CommandGroup>
    </CommandList>
    <CommandEmpty>No matching commands.</CommandEmpty>
  </CommandPalette>
);
