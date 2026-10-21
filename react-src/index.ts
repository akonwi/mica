// @akonwi/mica/react — React components for mica.
//
// An adapter, not a second implementation: every component renders the
// same documented markup as plain mica and leaves behavior to the
// browser and mica's enhancement modules. Import mica.css yourself.

export * from "./layout.js";
export * from "./content.js";
export { MicaModule, useMicaModule, type MicaModuleName } from "./internal/modules.js";
export type { HostProps, PartProps, Style } from "./internal/types.js";
