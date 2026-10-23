import { List, ListTrailing } from "@akonwi/mica/react";

export default (
  <List>
    <li>Renew the domain before March 3.</li>
    <li>
      Rotate the staging API keys <ListTrailing as="time" dateTime="2026-03-03">Mar 3</ListTrailing>
    </li>
  </List>
);
