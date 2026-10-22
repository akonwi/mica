import { Switcher } from "@akonwi/mica/react";

export default {
  example: (
    <Switcher gap="md" threshold="lg">
      {["a", "b", "c"].map((n) => <div key={n} className="card tall">{n}</div>)}
    </Switcher>
  ),
};
