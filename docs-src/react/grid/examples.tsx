import { Grid } from "@akonwi/mica/react";

export default {
  example: (
    <Grid gap="md" min="xs">
      {[1, 2, 3, 4].map((n) => <div key={n} className="card tall">{n}</div>)}
    </Grid>
  ),
};
