"use client";
// Header and navigation menu: <m-header> enhanced by header.js (loaded on
// the client).
//
//   <header>
//     <Header align="end">
//       <HeaderBrand href="/">Acme</HeaderBrand>
//       <NavigationMenu aria-label="Primary">
//         <details>
//           <summary>Product</summary>
//           <NavigationPanel><a href="/projects">Projects</a></NavigationPanel>
//         </details>
//         <a href="/pricing">Pricing</a>
//       </NavigationMenu>
//       <HeaderMenuButton>Menu</HeaderMenuButton>
//     </Header>
//   </header>
//
// The header wires the menu button to the nav (a generated id unless
// `navId` is given). Without the module the nav stays inline; with it,
// narrow headers collapse the nav into a native popover, and navigation
// groups get placement and dismissal. Groups and the menu button may be
// rendered conditionally: header.js rescans when they change.

import { createContext, use, useId, type ComponentProps, type ReactNode } from "react";
import type { HostProps, Style, VocabProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";
import { usePending } from "./internal/pending.js";

const HeaderContext = createContext<string | null>(null);

function useNavId(part: string): string {
  const id = use(HeaderContext);
  if (id === null) throw new Error(`${part} must be rendered inside <Header>.`);
  return id;
}

export type HeaderProps = HostProps<VocabProps<"m-header"> & { navId?: string; children?: ReactNode }>;
export function Header({ navId, ...props }: HeaderProps) {
  const generated = useId();
  return (
    <HeaderContext value={navId ?? generated}>
      <m-header {...props} {...usePending()} />
      <MicaModule name="header" />
    </HeaderContext>
  );
}

type NavProps = Omit<ComponentProps<"nav">, "id" | "style"> & { style?: Style };

/** The header's links. Give it an aria-label. */
export function HeaderNav(props: NavProps) {
  return <nav {...props} id={useNavId("HeaderNav")} />;
}

/** A header nav with disclosure groups: native details > summary + NavigationPanel. Give it an aria-label. */
export function NavigationMenu(props: NavProps) {
  return <nav {...props} id={useNavId("NavigationMenu")} data-navigation-menu="" />;
}

/** Opens the collapsed nav (a native popover invoker). Shown only when the nav collapses. */
export function HeaderMenuButton(props: Omit<ComponentProps<"button">, "style" | "popoverTarget"> & { style?: Style }) {
  return <button type="button" {...props} data-menu="" popoverTarget={useNavId("HeaderMenuButton")} />;
}
