// Enhanced components whose modules change markup React hydrates (moved
// nodes, written roles). Rendered in the root AND in the late boundary:
// the root's copies load the modules, so the late copies are server
// markup that exists after registration — the hydration gate's case.
import {
  Combobox, ComboboxInput, ComboboxOptions, CommandInput, CommandItem, CommandList, CommandPalette,
  Header, HeaderMenuButton, Menu, NavigationMenu, NavigationPanel, Popover, PopoverTrigger,
  Sidebar, SidebarClose, SidebarItem, SidebarLayout, SidebarMain, SidebarToggle,
} from "@akonwi/mica/react";

export function Gated({ id }: { id: string }) {
  return (
    <>
      <Combobox id={`cb-${id}`} status={null}>
        <ComboboxInput aria-label={`City ${id}`} />
        <ComboboxOptions><option value="Paris" /><option value="Lima" /></ComboboxOptions>
      </Combobox>
      <Popover>
        <PopoverTrigger>Actions {id}</PopoverTrigger>
        <Menu data-testid={`menu-${id}`}><button type="button">Rename</button><button type="button">Delete</button></Menu>
      </Popover>
      <CommandPalette id={`cmd-${id}`}>
        <CommandInput aria-label={`Search ${id}`} />
        <CommandList><CommandItem>Open</CommandItem></CommandList>
      </CommandPalette>
      <Header id={`hd-${id}`}>
        <NavigationMenu aria-label={`Site ${id}`}>
          <details><summary>Group</summary><NavigationPanel><a href="#x">X</a></NavigationPanel></details>
        </NavigationMenu>
        <HeaderMenuButton>Menu</HeaderMenuButton>
      </Header>
      {/* Narrow, so sidebar.js runs it in mobile mode: the panel moves into the dialog. */}
      <SidebarLayout id={`sbl-${id}`} sidebarId={`sb-${id}`} dialogLabel={`Navigation ${id}`} style={{ width: "30rem", "--sidebar-height": "12rem" }}>
        <Sidebar>
          <header role="presentation"><SidebarClose aria-label="Close navigation">×</SidebarClose></header>
          <nav aria-label={`Side ${id}`}><SidebarItem href="#a">A</SidebarItem></nav>
        </Sidebar>
        <SidebarMain><SidebarToggle aria-label="Toggle navigation">Nav</SidebarToggle></SidebarMain>
      </SidebarLayout>
    </>
  );
}

/** Every gated host is enhanced and carries no gate. Runs in the page. */
export const gatedReady = (ids: string[]) =>
  ids.every((id) => {
    const cb = document.getElementById(`cb-${id}`);
    const menu = document.querySelector(`[data-testid="menu-${id}"]`);
    const cmd = document.getElementById(`cmd-${id}`);
    return (
      cb?.querySelector(":scope > [data-combobox-popup]") &&
      menu?.hasAttribute("data-m-menu-enhanced") &&
      cmd?.querySelector("input")?.getAttribute("role") === "combobox" &&
      document.querySelector(`#hd-${id} > nav`)?.hasAttribute("data-m-navigation-ready") &&
      document.getElementById(`sb-${id}`)?.parentElement?.matches("dialog[data-sidebar-dialog]") &&
      !document.querySelector("[data-m-pending]")
    );
  });
