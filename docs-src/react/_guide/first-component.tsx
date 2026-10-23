import { Button, Card, CardBody, CardFooter, VStack } from "@akonwi/mica/react";

export function Welcome() {
  return (
    <Card>
      <CardBody>
        <VStack gap="sm">
          <h2>Welcome back</h2>
          <p>Pick up where you left off.</p>
        </VStack>
      </CardBody>
      <CardFooter divider>
        <Button type="button" variant="primary">Continue</Button>
      </CardFooter>
    </Card>
  );
}
