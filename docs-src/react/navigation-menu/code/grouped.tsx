import { Grid, NavigationPanel } from "@akonwi/mica/react";

export default (
  <NavigationPanel>
    <Grid style={{ "--min": "14rem" }}>
      <section>
        <h2>Workspace</h2>
        <a href="/projects"><strong>Projects</strong><small>Track your work.</small></a>
      </section>
      <section>
        <h2>Organization</h2>
        <a href="/teams"><strong>Teams</strong><small>Work together.</small></a>
      </section>
    </Grid>
  </NavigationPanel>
);
