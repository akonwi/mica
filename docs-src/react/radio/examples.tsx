import { HStack } from "@akonwi/mica/react";

export default {
  example: (
    <HStack gap="lg" wrap>
      <label><input type="radio" name="dr" defaultChecked /> One</label>
      <label><input type="radio" name="dr" /> Two</label>
      <label><input type="radio" name="dr" disabled /> Off-limits</label>
    </HStack>
  ),
};
