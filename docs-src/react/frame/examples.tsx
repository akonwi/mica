import { Frame, Grid } from "@akonwi/mica/react";

export default {
  example: (
    <Grid gap="md" min="xs">
      <Frame ratio="16:9" className="card"><p>16:9 (default)</p></Frame>
      <Frame ratio="square" className="card"><p>square</p></Frame>
      <Frame ratio="4:3" className="card"><p>4:3</p></Frame>
      <Frame style={{ "--ratio": "21 / 9" }} className="card"><p>--ratio: 21/9</p></Frame>
    </Grid>
  ),
};
