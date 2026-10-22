import { Card, CardBody, CardHeader, List, ListBody } from "@akonwi/mica/react";

export default (
  <Card>
    <CardHeader><h3>My notes</h3></CardHeader>
    <CardBody flush divider>
      <List ordered>
        <li><ListBody><p>First observation…</p></ListBody></li>
        <li><ListBody><p>Second observation…</p></ListBody></li>
      </List>
    </CardBody>
  </Card>
);
