import { Card, CardBody, CardFooter, CardHeader } from "@akonwi/mica/react";

export default (
  <Card>
    <CardHeader>
      <div><h3>Match observations</h3><p>Private notes</p></div>
      <button type="button">Add note</button>
    </CardHeader>
    <CardBody divider><p>Your observations…</p></CardBody>
    <CardFooter divider>
      <p>Only visible to you</p>
      <a href="/notes">View all notes</a>
    </CardFooter>
  </Card>
);
