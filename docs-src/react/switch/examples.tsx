import { HStack, Switch } from "@akonwi/mica/react";

export default {
  example: (
    <HStack gap="lg" wrap>
      <label><Switch defaultChecked /> Notifications</label>
      <label><Switch /> Marketing</label>
      <label><Switch disabled /> Locked</label>
    </HStack>
  ),
};
