import { Callout, CalloutBody, CalloutDismiss } from "@akonwi/mica/react";

// Dismissal is yours: set hidden on the callout and move focus.
export default (
  <Callout id="confirmation" variant="success">
    <svg data-callout-icon="" viewBox="0 0 24 24" aria-hidden="true"
         fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m5 12 4 4L19 6" />
    </svg>
    <CalloutBody>
      <p>Your domain is verified and ready to use.</p>
    </CalloutBody>
    <CalloutDismiss aria-label="Dismiss domain confirmation">
      <svg viewBox="0 0 24 24" aria-hidden="true"
           fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </CalloutDismiss>
  </Callout>
);
