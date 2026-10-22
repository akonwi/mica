// The enhancement modules, each behind a static import() so bundlers split
// it into its own chunk and nothing loads until asked. No directive: safe to
// import from server and client modules alike (importing this file runs
// none of the modules).

export const loaders = {
  avatar: () => import("../../avatar.js"),
  breadcrumbs: () => import("../../breadcrumbs.js"),
  combobox: () => import("../../combobox.js"),
  command: () => import("../../command.js"),
  drawer: () => import("../../drawer.js"),
  field: () => import("../../field.js"),
  header: () => import("../../header.js"),
  invoker: () => import("../../invoker.js"),
  menu: () => import("../../menu.js"),
  select: () => import("../../select.js"),
  sidebar: () => import("../../sidebar.js"),
  table: () => import("../../table.js"),
  tabs: () => import("../../tabs.js"),
  toast: () => import("../../toast.js"),
};

export type MicaModuleName = keyof typeof loaders;

/** Load a module (once) and resolve with its exports. Browser only. */
export const loadMicaModule = <N extends MicaModuleName>(name: N): ReturnType<(typeof loaders)[N]> =>
  loaders[name]() as ReturnType<(typeof loaders)[N]>;
