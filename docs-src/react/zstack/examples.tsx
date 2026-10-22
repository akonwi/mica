import { ZStack } from "@akonwi/mica/react";

export default {
  example: (
    <ZStack style={{ minBlockSize: "8rem" }}>
      <div style={{ background: "linear-gradient(135deg, var(--neutral-7), var(--neutral-9))" }} />
      <p style={{ placeSelf: "center", margin: 0 }}>centered layer</p>
      <p className="swatch" style={{ placeSelf: "start end", margin: "var(--space-sm)" }}>badge</p>
    </ZStack>
  ),
};
