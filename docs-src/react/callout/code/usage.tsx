import { Callout, CalloutActions, CalloutBody, CalloutTitle } from "@akonwi/mica/react";

export default (
  <Callout variant="warning">
    <CalloutBody>
      <CalloutTitle as="h3">Your trial ends in 3 days</CalloutTitle>
      <p>Choose a plan to keep your projects available.</p>
      <CalloutActions>
        <a href="/billing">View plans</a>
      </CalloutActions>
    </CalloutBody>
  </Callout>
);
