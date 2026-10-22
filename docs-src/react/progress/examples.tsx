import { VStack } from "@akonwi/mica/react";

const meter = { min: 0, max: 100, low: 60, high: 85, optimum: 30 };

export default {
  example: (
    <VStack gap="md">
      <progress max={100} value={33} />
      <progress max={100} value={80} />
      <meter {...meter} value={42} />
      <meter {...meter} value={74} />
      <meter {...meter} value={93} />
    </VStack>
  ),
};
