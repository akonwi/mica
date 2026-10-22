// Client entry for tools/react-browser-check.tsx: hydrates the server-rendered
// fixture for the current route.
//   ?eager  imports the modules before hydrating, so elements upgrade
//           before React sees them (the gated ones must wait for it);
//   ?strict wraps the root in StrictMode (double effects on mount);
//   ?delay  waits for window.__hydrate() — lets the check act on server
//           HTML (native invokers work without React) before hydration.
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { App } from "./app.tsx";
import { Fight, Interactive } from "./interactive.tsx";
import { Enhanced } from "./enhanced.tsx";
import { Shell } from "./shell.tsx";

const errors: string[] = [];
const w = window as any;
w.__errors = errors;
w.__log ??= [];
if (location.search.includes("eager")) await Promise.all([
  import("@akonwi/mica/avatar.js"), import("@akonwi/mica/table.js"), import("@akonwi/mica/tabs.js"),
  import("@akonwi/mica/combobox.js"), import("@akonwi/mica/menu.js"), import("@akonwi/mica/command.js"),
  import("@akonwi/mica/header.js"), import("@akonwi/mica/sidebar.js"),
]);
if (location.search.includes("delay")) await new Promise((resolve) => (w.__hydrate = resolve));
const Root = { "/interactive": Interactive, "/fight": Fight, "/enhanced": Enhanced, "/shell": Shell }[location.pathname] ?? App;
const tree = location.search.includes("strict") ? <StrictMode><Root /></StrictMode> : <Root />;
hydrateRoot(document.getElementById("root")!, tree, {
  onRecoverableError: (e) => errors.push(String(e)),
});
w.__hydrated = true;
