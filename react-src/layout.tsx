// Layout primitives. CSS-only: each renders its m-* element with the
// same attribute vocabulary as plain markup. No hooks, no "use client" —
// safe in React Server Components. Props derive from internal/vocab.ts,
// which is tested against mica.css.

import type { HostProps, VocabProps } from "./internal/types.js";

export type VStackProps = HostProps<VocabProps<"m-vstack">>;
export function VStack(props: VStackProps) {
  return <m-vstack {...props} />;
}

export type HStackProps = HostProps<VocabProps<"m-hstack">>;
export function HStack(props: HStackProps) {
  return <m-hstack {...props} />;
}

export type ZStackProps = HostProps<VocabProps<"m-zstack">>;
export function ZStack(props: ZStackProps) {
  return <m-zstack {...props} />;
}

export type CenterProps = HostProps<VocabProps<"m-center">>;
export function Center(props: CenterProps) {
  return <m-center {...props} />;
}

export type BoxProps = HostProps<VocabProps<"m-box">>;
export function Box(props: BoxProps) {
  return <m-box {...props} />;
}

export type GridProps = HostProps<VocabProps<"m-grid">>;
export function Grid(props: GridProps) {
  return <m-grid {...props} />;
}

export type SidecarProps = HostProps<VocabProps<"m-sidecar">>;
/** Exactly two children: the first is the sidecar (the last with `side="end"`). */
export function Sidecar({ sideWidth, ...props }: SidecarProps) {
  return <m-sidecar {...props} side-width={sideWidth} />;
}

export type SwitcherProps = HostProps<VocabProps<"m-switcher">>;
export function Switcher(props: SwitcherProps) {
  return <m-switcher {...props} />;
}

export type ReelProps = HostProps<VocabProps<"m-reel">>;
export function Reel(props: ReelProps) {
  return <m-reel {...props} />;
}

export type FrameProps = HostProps<VocabProps<"m-frame">>;
export function Frame(props: FrameProps) {
  return <m-frame {...props} />;
}

export type CoverProps = HostProps<VocabProps<"m-cover">>;
export function Cover(props: CoverProps) {
  return <m-cover {...props} />;
}
