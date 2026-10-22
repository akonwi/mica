import { HStack } from "@akonwi/mica/react";

export default (
  <>
    <HStack gap="sm">…</HStack>      {/* one row, like SwiftUI */}
    <HStack gap="sm" wrap>…</HStack> {/* allowed to wrap */}
  </>
);
