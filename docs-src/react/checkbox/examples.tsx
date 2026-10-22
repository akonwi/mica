import { Checkbox, HStack } from "@akonwi/mica/react";

export default {
  example: (
    <HStack gap="lg" wrap>
      <label><Checkbox defaultChecked /> Checked</label>
      <label><Checkbox /> Unchecked</label>
      <label><Checkbox id="dc-ind" indeterminate /> Indeterminate</label>
      <label><Checkbox disabled defaultChecked /> Disabled</label>
    </HStack>
  ),
};
