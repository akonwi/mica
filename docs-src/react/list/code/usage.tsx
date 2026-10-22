import { List, ListActions, ListBody, ListMeta } from "@akonwi/mica/react";

export default (
  <List ordered>
    <li>
      <ListBody>
        <p>The midfield stayed compact after the break.</p>
        <ListMeta>
          <time dateTime="2026-09-06T16:42:00">Today, 4:42 PM</time>
          <ListActions>
            <button type="button" aria-label="Edit note from 4:42 PM">Edit</button>
          </ListActions>
        </ListMeta>
      </ListBody>
    </li>
  </List>
);
