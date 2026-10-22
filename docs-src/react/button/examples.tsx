import { Button, HStack, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="md">
      <HStack gap="sm" wrap>
        <Button>Default</Button>
        <Button variant="primary">Primary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </HStack>
      <HStack gap="sm" wrap>
        <Button size="small">Small</Button>
        <Button size="large">Large</Button>
        <Button disabled>Disabled</Button>
        <Button variant="primary" disabled>Disabled primary</Button>
        <Button as="a" href="#">Link as button</Button>
      </HStack>
    </VStack>
  ),
};
