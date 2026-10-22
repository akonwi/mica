// Type-level fixtures for the React layer; checked by `tsc -p tsconfig.json`
// (run from tools/react.test.tsx). Every @ts-expect-error is an assertion:
// if the line stops being an error, typechecking fails.
import { useRef, type CSSProperties } from "react";
import * as M from "../../react-src/index.js";

const plainStyle: CSSProperties = { color: "red" };

export function Valid() {
  const ref = useRef<HTMLElement>(null);
  return (
    <M.VStack ref={ref} gap="lg" align="center" id="x" onClick={() => {}}>
      <M.HStack justify="between" wrap />
      <M.Sidecar side="end" sideWidth="md" />
      <M.Callout variant="neutral" />
      <M.ListTitle as="h3" />
      <M.ListTitle as="a" href="/notes/1">Note</M.ListTitle>
      <M.ListMeta as="time" dateTime="2026-09-06">Today</M.ListMeta>
      <M.ListTitle ref={useRef<HTMLParagraphElement>(null)} />
      <M.List ordered start={3} reversed ref={useRef<HTMLOListElement>(null)} />
      <M.List ref={useRef<HTMLUListElement>(null)} />
      <M.Skeleton style={{ "--skeleton-width": "60%" }} />
      <M.Box style={plainStyle} />
      <M.Avatar blobatar="seed" contained />
    </M.VStack>
  );
}

// A router link component, as `as` targets usually are.
function Link({ to, ...props }: { to: string } & Omit<React.ComponentProps<"a">, "href">) {
  return <a href={to} {...props} />;
}

export function ValidPhase2() {
  return (
    <>
      <M.Button variant="primary" size="small" type="submit" ref={useRef<HTMLButtonElement>(null)} />
      <M.Button as="a" href="/docs" variant="ghost" />
      <M.Button as={Link} to="/docs" variant="danger" />
      <M.Button as="input" type="submit" value="Go" size="small" />
      <M.Checkbox indeterminate checked onChange={() => {}} />
      <M.Switch defaultChecked name="notify" />
      <M.Segmented name="view" value="list" onValueChange={(v: string) => v}>
        <M.SegmentedOption value="list">List</M.SegmentedOption>
      </M.Segmented>
      <M.Stepper aria-label="Date"><M.StepperPrevious /><span /><M.StepperNext /><M.StepperReset /></M.Stepper>
      <M.Field><input required /><M.FieldError match="value-missing" /><M.FieldError /></M.Field>
      <M.Dialog open onOpenChange={(open: boolean) => open}>
        <M.DialogTrigger>Open</M.DialogTrigger>
        <M.DialogContent onClose={(e) => e.currentTarget.returnValue}><M.DialogDismiss aria-label="Close" /></M.DialogContent>
        <M.DrawerContent avoidKeyboard={false}><M.DialogClose>Cancel</M.DialogClose></M.DrawerContent>
      </M.Dialog>
      <M.Popover><M.PopoverTrigger /><M.PopoverMenu popover="manual"><M.PopoverClose /></M.PopoverMenu></M.Popover>
      <M.Accordion exclusive><M.AccordionItem defaultOpen onOpenChange={(o: boolean) => o}><M.AccordionSummary /></M.AccordionItem></M.Accordion>
      <M.Accordion exclusive value={null} onValueChange={(v: string | null) => v}><M.AccordionItem value="a" /></M.Accordion>
      <M.Segmented><M.SegmentedOption value="a" required ref={useRef<HTMLInputElement>(null)} className="seg" /></M.Segmented>
    </>
  );
}

export function ValidPhase3() {
  return (
    <>
      <M.Tabs value="a" onValueChange={(v: string) => v} variant="underline">
        <M.TabsList aria-label="x"><M.Tab value="a">A</M.Tab></M.TabsList>
        <M.TabsPanel value="a" />
      </M.Tabs>
      <M.Popover>
        <M.PopoverTrigger />
        <M.Menu align="end" aria-label="Actions"><M.MenuBack /><M.MenuHeading as="h3" /></M.Menu>
        <M.ContextMenuTarget as="article" tabIndex={0} />
      </M.Popover>
      <M.CommandPalette filter="manual">
        <M.CommandInput aria-label="Find" />
        <M.CommandList dividers><M.CommandGroup><M.CommandItem keywords="x" onClick={() => {}} /><M.CommandItem as="a" href="/" /></M.CommandGroup></M.CommandList>
        <M.CommandEmpty />
      </M.CommandPalette>
      <M.Combobox filter="manual" status={null} onOptionSelect={(o: M.ComboboxOption) => o.key}>
        <M.ComboboxInput value="" onChange={() => {}} /><M.ComboboxOptions><option value="x" data-key="k" /></M.ComboboxOptions>
      </M.Combobox>
      <M.Breadcrumbs aria-label="Breadcrumb"><M.BreadcrumbOverflow label="More" /><li><M.BreadcrumbCurrent>Here</M.BreadcrumbCurrent></li></M.Breadcrumbs>
      <M.Header align="end" navId="site">
        <M.HeaderBrand href="/" /><M.HeaderNav aria-label="Primary" /><M.HeaderActions /><M.HeaderMenuButton />
      </M.Header>
      <M.Header><M.NavigationMenu aria-label="Primary"><details><summary /><M.NavigationPanel /></details></M.NavigationMenu></M.Header>
      <M.SidebarLayout sidebarId="s" dialogLabel="Nav" variant="inset" collapse="icon" persist="false" onToggle={(s: M.SidebarState) => s.expanded}>
        <M.Sidebar>
          <M.SidebarClose aria-label="Close" />
          <M.SidebarItem href="/"><M.SidebarIcon /><M.SidebarLabel /><M.SidebarBadge /></M.SidebarItem>
          <details><M.SidebarItem as="summary"><M.SidebarChevron /></M.SidebarItem><M.SidebarSubnav /></details>
        </M.Sidebar>
        <M.SidebarMain as="section"><M.SidebarToggle aria-label="Toggle" /></M.SidebarMain>
      </M.SidebarLayout>
    </>
  );
}
export function SidebarStatus() {
  const { state, open, close, toggle } = M.useSidebar();
  void [open, close, toggle];
  return state === null ? null : <p>{state.mobile ? "mobile" : "desktop"} {String(state.expanded)}</p>;
}
export function ToastButton() {
  const toast = M.useToast();
  return <button onClick={() => void toast("Saved", { variant: "success", duration: 3000 })}>Save</button>;
}
export function ToastTypes() {
  const toast = M.useToast();
  // @ts-expect-error variant is success | warning | danger
  void toast("Saved", { variant: "info" });
  // @ts-expect-error the title is required
  void toast();
  return null;
}

export function InvalidPhase3() {
  return (
    <>
      {/* @ts-expect-error tabs values are strings */}
      <M.Tabs value={1} />
      {/* @ts-expect-error a Tab needs a value */}
      <M.Tab>A</M.Tab>
      {/* @ts-expect-error align is start | end */}
      <M.Menu align="center" />
      {/* @ts-expect-error filter is manual or omitted */}
      <M.CommandPalette filter="fuzzy" />
      {/* @ts-expect-error the input's list is wired by Combobox */}
      <M.ComboboxInput list="elsewhere" />
      {/* @ts-expect-error the overflow needs an accessible label */}
      <M.BreadcrumbOverflow />
      {/* @ts-expect-error header align is start | end */}
      <M.Header align="center" />
      {/* @ts-expect-error the header wires the menu button */}
      <M.HeaderMenuButton popoverTarget="elsewhere" />
      {/* @ts-expect-error the header owns the nav id */}
      <M.HeaderNav id="elsewhere" />
      {/* @ts-expect-error the sidebar needs an id and a dialog name */}
      <M.SidebarLayout />
      {/* @ts-expect-error collapse is icon or omitted */}
      <M.SidebarLayout sidebarId="s" dialogLabel="d" collapse="rail" />
      {/* @ts-expect-error persist only opts out */}
      <M.SidebarLayout sidebarId="s" dialogLabel="d" persist="true" />
    </>
  );
}

export function InvalidPhase2() {
  return (
    <>
      {/* @ts-expect-error no such button variant */}
      <M.Button variant="secondary" />
      {/* @ts-expect-error a router Link needs its own props */}
      <M.Button as={Link} href="/docs" />
      {/* @ts-expect-error a switch is always a checkbox */}
      <M.Switch type="radio" />
      {/* @ts-expect-error not a validity cause */}
      <M.FieldError match="required" />
      {/* @ts-expect-error open is driven through showModal, never rendered */}
      <M.DialogContent open />
      {/* @ts-expect-error popover state is native vocabulary */}
      <M.PopoverContent popover="sometimes" />
      {/* @ts-expect-error the trigger owns popovertarget */}
      <M.PopoverTrigger popoverTarget="elsewhere" />
    </>
  );
}

export function Invalid() {
  return (
    <>
      {/* @ts-expect-error not a gap token */}
      <M.VStack gap="huge" />
      {/* @ts-expect-error vstack has no justify */}
      <M.VStack justify="center" />
      {/* @ts-expect-error hstack justify has no stretch */}
      <M.HStack justify="stretch" />
      {/* @ts-expect-error grid min stops at lg */}
      <M.Grid min="xl" />
      {/* @ts-expect-error badge has no neutral variant */}
      <M.Badge variant="neutral" />
      {/* @ts-expect-error a paragraph has no href; `as="a"` is required */}
      <M.ListTitle href="/x" />
      {/* @ts-expect-error contained is boolean */}
      <M.Avatar contained="yes" />
    </>
  );
}

// --- types/react.d.ts matches the vocabulary exactly -------------------
// The JSX typings are hand-maintained (vendorable, standalone). For every
// vocab tag, the attributes they declare beyond HTMLAttributes must equal
// what mica.css styles — no missing values, and no extras that do nothing.
// A mismatch names the tag in the error.
import type { DetailedHTMLProps, HTMLAttributes, JSX } from "react";
import type { fullVocab } from "../../react-src/internal/vocab.js";
import type { PropType } from "../../react-src/internal/types.js";

type V = typeof fullVocab;
type Base = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
type Typings<Tag extends keyof V> = {
  [K in Exclude<keyof JSX.IntrinsicElements[Tag], keyof Base>]-?: NonNullable<JSX.IntrinsicElements[Tag][K]>;
};
type Expected<Tag extends keyof V> = { -readonly [K in keyof V[Tag]]-?: PropType<V[Tag][K]> };
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

export const typingsMatchVocab: { [Tag in keyof V]: true } = {} as {
  [Tag in keyof V]: Equal<Typings<Tag>, Expected<Tag>>;
};
