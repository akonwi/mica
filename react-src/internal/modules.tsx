"use client";
// Client-only registration of mica's enhancement modules.
//
// The modules define custom elements at import time, so they must never
// run during server rendering. Each loader is a static import() so
// bundlers can split it into its own chunk; nothing loads until a
// component that needs it mounts. Server-rendered markup is complete
// without them — the module upgrades it after hydration, exactly as it
// would upgrade plain server HTML.

import { useEffect } from "react";

const loaders = {
  avatar: () => import("../../avatar.js"),
  drawer: () => import("../../drawer.js"),
  field: () => import("../../field.js"),
  invoker: () => import("../../invoker.js"),
  select: () => import("../../select.js"),
  table: () => import("../../table.js"),
};

export type MicaModuleName = keyof typeof loaders;

export function useMicaModule(name: MicaModuleName): void {
  useEffect(() => {
    // A failed chunk load leaves the server markup as-is (it's complete);
    // report it rather than leave an unhandled rejection.
    loaders[name]().catch((error) => console.error(`mica: failed to load ${name}.js`, error));
  }, [name]);
}

/** Renders nothing; registers a module on the client. Lets server components opt in. */
export function MicaModule({ name }: { name: MicaModuleName }): null {
  useMicaModule(name);
  return null;
}
