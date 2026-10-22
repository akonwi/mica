import { Badge, HStack } from "@akonwi/mica/react";

export default {
  example: (
    <HStack gap="xs" wrap>
      <Badge>Default</Badge>
      <Badge variant="primary">Primary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="danger">Danger</Badge>
      <Badge count>8</Badge>
    </HStack>
  ),
};
