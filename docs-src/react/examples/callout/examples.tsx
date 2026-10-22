import { useRef, useState } from "react";
import { Badge, Button, Callout, CalloutActions, CalloutBody, CalloutDismiss, CalloutTitle } from "@akonwi/mica/react";
import { useBodyFlag, useDarkToggle } from "../demo";

const Info = () => (<><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-10v1" /></>);
const Check = () => (<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>);

function App() {
  const dark = useDarkToggle();
  const [narrow, setNarrow] = useBodyFlag("data-narrow");
  const [noIcons, setNoIcons] = useBodyFlag("data-no-icons");
  const [retried, setRetried] = useState(false);
  const [saved, setSaved] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const plans = useRef<HTMLDialogElement>(null);
  const save = useRef<HTMLButtonElement>(null);
  return (
    <main>
      <p className="eyebrow">MICA / ALERTS & CALLOUTS</p>
      <h1>A little context. The right emphasis.</h1>
      <p className="intro">Messages that stay with the content they explain. Soft tints for guidance, confirmations, warnings, and problems.</p>
      <div className="controls">
        <label><input type="checkbox" id="dark" {...dark} /> Dark theme</label>
        <label><input type="checkbox" id="narrow" checked={narrow} onChange={(e) => setNarrow(e.target.checked)} /> Mobile width</label>
        <label><input type="checkbox" id="icons" checked={!noIcons} onChange={(e) => setNoIcons(!e.target.checked)} /> Optional icons</label>
      </div>
      <div className="comparisons">
        <section className="concept">
          <header>
            <h2>Variants</h2>
            <p>Neutral guidance, success, warning, and danger.</p>
          </header>
          <div className="samples">
            <Callout variant="neutral">
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <Info />
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">Shared with your team</CalloutTitle>
                <p>Changes to these settings apply to everyone in this workspace.</p>
              </CalloutBody>
            </Callout>
            <Callout variant="success">
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <Check />
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">Domain verified</CalloutTitle>
                <p>Your custom domain is connected and ready to use.</p>
              </CalloutBody>
            </Callout>
            <Callout variant="warning">
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m12 3 10 18H2L12 3Z" />
                <path d="M12 9v5m0 3v1" />
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">Your trial ends in 3 days</CalloutTitle>
                <p>Choose a plan to keep your team’s projects available.</p>
                <CalloutActions className="actions">
                  <button type="button" onClick={() => plans.current!.showModal()}>View plans</button>
                </CalloutActions>
              </CalloutBody>
            </Callout>
            <Callout variant={retried ? "success" : "danger"}>
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {retried ? <Check /> : <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>}
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">{retried ? "Changes saved" : "Changes couldn’t be saved"}</CalloutTitle>
                <p>{retried ? "Your connection is back and your edits are up to date." : "Your edits are still here. Check your connection and try again."}</p>
                <CalloutActions className="actions">
                  <button type="button" disabled={retried} onClick={() => { setRetried(true); setAnnouncement("Connection restored. Your changes have been saved."); }}>{retried ? "Saved" : "Try again"}</button>
                </CalloutActions>
              </CalloutBody>
            </Callout>
          </div>
        </section>
      </div>
      <section className="context" id="in-context">
        <h2>In context</h2>
        <p>A message without a title, inline links, and optional dismissal, alongside a working form.</p>
        <div className="context-grid">
          <section className="settings" aria-labelledby="workspace-title">
            <h3 id="workspace-title">Workspace settings</h3>
            <Callout variant="neutral">
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <Info />
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">Visible to your team</CalloutTitle>
                <p>Your workspace name appears in project invitations and shared links.</p>
              </CalloutBody>
            </Callout>
            <label>Workspace name<input defaultValue="Acme Studio" /></label>
            <label>Contact email<input type="email" defaultValue="hello@example.com" /></label>
            <Callout variant="warning">
              <CalloutBody className="body">
                <p>Changing your email requires verification. Your current address stays active until you confirm the new one.</p>
              </CalloutBody>
            </Callout>
            <footer>
              <Button ref={save} variant="primary" id="save" onClick={() => { setSaved(true); setAnnouncement("Workspace settings saved."); }}>Save changes</Button>
            </footer>
          </section>
          <div className="extras">
            <Callout variant="success" id="saved" hidden={!saved}>
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <Check />
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">All changes saved</CalloutTitle>
                <p>Your team can see the updated settings.</p>
              </CalloutBody>
              <CalloutDismiss className="dismiss" aria-label="Dismiss saved confirmation" onClick={() => { setSaved(false); save.current!.focus(); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </CalloutDismiss>
            </Callout>
            <Callout variant="neutral">
              <svg className="icon" data-callout-icon="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <Info />
              </svg>
              <CalloutBody className="body">
                <CalloutTitle as="h3">Need a hand?</CalloutTitle>
                <p>Read the <a href="#guidance">workspace setup guide</a> for naming and access recommendations.</p>
              </CalloutBody>
            </Callout>
            <p className="caption" id="guidance">Icons, links, actions, and dismissal are optional authored content. Static callouts do not interrupt screen readers. “Save changes” demonstrates an application-owned status announcement.</p>
          </div>
        </div>
      </section>
      <p id="announcement" role="status" className="caption">{announcement}</p>
      <div className="reference">
        <span className="caption">Current Mica controls</span>
        <Button variant="primary">Primary</Button>
        <button>Default</button>
        <button disabled>Disabled</button>
        <Badge variant="warning">Warning</Badge>
      </div>
      <dialog ref={plans} id="plans" aria-labelledby="plans-title">
        <h2 id="plans-title">Keep your team’s work available</h2>
        <p>This is where your application would show plan options. The callout only provides the entry point.</p>
        <form method="dialog">
          <button>Close</button>
        </form>
      </dialog>
    </main>
  );
}

export default { app: App };
