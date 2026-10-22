import { Cover } from "@akonwi/mica/react";

export default {
  example: (
    <Cover className="card" style={{ "--min-height": "18rem" }}>
      <p>pinned top</p>
      <p data-principal="" style={{ fontSize: "1.5rem", fontWeight: 600 }}>the explicit principal element</p>
      <p>pinned bottom ↓</p>
    </Cover>
  ),
};
