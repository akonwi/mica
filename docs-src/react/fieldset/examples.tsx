import { Switcher, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <>
      <fieldset>
        <legend>Profile</legend>
        <VStack gap="md"><VStack gap="2xs"><label htmlFor="df-n">Name</label><input id="df-n" type="text" /></VStack></VStack>
      </fieldset>
      <fieldset disabled style={{ marginBlockStart: "var(--space-lg)" }}>
        <legend>Billing (disabled)</legend>
        <VStack gap="md">
          <VStack gap="2xs"><label htmlFor="df-c">Card number</label><input id="df-c" type="text" inputMode="numeric" autoComplete="cc-number" defaultValue="4242 4242 4242 4242" /></VStack>
          <Switcher threshold="sm">
            <VStack gap="2xs"><label htmlFor="df-e">Expiration</label><input id="df-e" type="text" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" defaultValue="12 / 28" /></VStack>
            <VStack gap="2xs"><label htmlFor="df-v">CVV</label><input id="df-v" type="text" inputMode="numeric" autoComplete="cc-csc" defaultValue="123" /></VStack>
            <VStack gap="2xs"><label htmlFor="df-z">ZIP code</label><input id="df-z" type="text" inputMode="numeric" autoComplete="postal-code" defaultValue="94107" /></VStack>
          </Switcher>
          <label><input type="checkbox" defaultChecked /> Save card</label>
        </VStack>
      </fieldset>
    </>
  ),
};
