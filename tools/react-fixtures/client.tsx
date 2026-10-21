// Client entry for tools/react-browser-check.tsx: hydrates the server-rendered
// fixture. `?eager` imports avatar.js before hydrating, so every avatar is
// upgraded (inline paint written) before React sees it.
import { hydrateRoot } from "react-dom/client";
import { App } from "./app.tsx";

const errors: string[] = [];
(window as any).__errors = errors;
if (location.search.includes("eager")) await import("@akonwi/mica/avatar.js");
hydrateRoot(document.getElementById("root")!, <App />, {
  onRecoverableError: (e) => errors.push(String(e)),
});
