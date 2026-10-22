// React JSX typings for mica's custom elements.
//
// React 19 supports custom elements natively; this file only teaches
// TypeScript the tags and their styling attributes. It is the typed
// mirror of the attribute selectors in mica.css — when an element or
// attribute changes there, it changes here.
//
// Usage (tsconfig `include` or a triple-slash reference):
//   /// <reference types="@akonwi/mica/types/react" />
// or copy the file alongside a vendored mica.css.

import type { DetailedHTMLProps, HTMLAttributes } from 'react'

type Gap = 'none' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
type Align = 'start' | 'center' | 'end' | 'stretch'
type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

type MicaElement<Extra = Record<never, never>> = DetailedHTMLProps<
  HTMLAttributes<HTMLElement>,
  HTMLElement
> &
  Extra

type StackProps = {
  gap?: Gap
  align?: Align
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      // layout
      'm-vstack': MicaElement<StackProps>
      'm-hstack': MicaElement<
        StackProps & { justify?: 'start' | 'center' | 'end' | 'between'; wrap?: boolean }
      >
      'm-zstack': MicaElement<{ align?: Align; justify?: 'start' | 'center' | 'end' | 'stretch' }>
      'm-center': MicaElement<{ max?: Breakpoint; gutter?: 'sm' | 'md' | 'lg' }>
      'm-box': MicaElement<{ pad?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' }>
      'm-grid': MicaElement<{ min?: 'xs' | 'sm' | 'md' | 'lg'; gap?: Gap }>
      'm-sidecar': MicaElement<{
        side?: 'end'
        'side-width'?: 'xs' | 'sm' | 'md'
        gap?: Gap
      }>
      'm-switcher': MicaElement<{ threshold?: 'sm' | 'md' | 'lg' | 'xl'; gap?: Gap }>
      'm-reel': MicaElement<{ gap?: Gap; snap?: 'none' | 'mandatory' }>
      'm-frame': MicaElement<{
        ratio?: 'square' | '16:9' | '9:16' | '4:3' | '3:2' | '2:1'
      }>
      'm-cover': MicaElement<{
        gap?: Gap
        pad?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
      }>

      // components
      'm-segmented': MicaElement
      'm-sidebar': MicaElement<{ 'dialog-label'?: string }>
      'm-sidebar-layout': MicaElement<{ variant?: 'docked' | 'inset'; collapse?: 'icon'; persist?: 'false' }>
      'm-table-scroll': MicaElement
      'm-breadcrumb-overflow': MicaElement
      'm-header': MicaElement<{ align?: 'start' | 'end' }>
      'm-stepper': MicaElement
      'm-tabs': MicaElement<{ variant?: 'underline' }>
      'm-badge': MicaElement<{
        variant?: 'primary' | 'success' | 'warning' | 'danger'
        count?: boolean
      }>
      'm-avatar': MicaElement<{
        blobatar?: string
        contained?: boolean
      }>
      'm-card': MicaElement
      'm-card-header': MicaElement<{ divider?: boolean }>
      'm-card-body': MicaElement<{ flush?: boolean; divider?: boolean }>
      'm-card-footer': MicaElement<{ divider?: boolean }>
      'm-callout': MicaElement<{ variant?: 'neutral' | 'success' | 'warning' | 'danger' }>
      'm-skeleton': MicaElement
      'm-toast': MicaElement<{
        popover?: 'manual'
        variant?: 'success' | 'warning' | 'danger'
        duration?: string | number
      }>
      'm-field': MicaElement
      'm-error': MicaElement<{
        active?: boolean
        match?:
          | 'value-missing'
          | 'type-mismatch'
          | 'pattern-mismatch'
          | 'too-long'
          | 'too-short'
          | 'range-underflow'
          | 'range-overflow'
          | 'step-mismatch'
          | 'bad-input'
          | 'custom-error'
      }>
      'm-menu': MicaElement<{ align?: 'start' | 'end' }>
      'm-command-palette': MicaElement<{ filter?: 'manual' }>
      'm-command-list': MicaElement<{ dividers?: boolean }>
      'm-command-group': MicaElement
      'm-combobox': MicaElement<{ filter?: 'manual' }>
    }
  }
}
