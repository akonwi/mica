import { CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandPalette } from "@akonwi/mica/react";

// Links are written for docs/react/ (the theme builder is HTML-only).
export default {
  palette: (
    <CommandPalette>
      <header><CommandInput aria-label="Find a page" placeholder="Find a page…" /></header>
      <CommandList dividers aria-label="Pages">
        <CommandGroup>
          <h3>Design</h3>
          <CommandItem as="a" href="../theme-builder.html" keywords="colors radius appearance"><span>Theme builder<small>Make Mica your own.</small></span></CommandItem>
        </CommandGroup>
        <CommandGroup>
          <h3>Components</h3>
          <CommandItem as="a" href="list.html"><span>Lists</span></CommandItem>
          <CommandItem as="a" href="dialog.html"><span>Dialogs</span></CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandEmpty>No matching commands.</CommandEmpty>
      <footer>↑ ↓ to move · Enter to open</footer>
    </CommandPalette>
  ),
};
