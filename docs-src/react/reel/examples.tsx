import { Reel } from "@akonwi/mica/react";

export default {
  example: (
    <Reel gap="md" tabIndex={0} role="region" aria-label="example slides">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n} className="card tall" style={{ inlineSize: "10rem" }}>{`slide ${n}`}</div>
      ))}
    </Reel>
  ),
};
