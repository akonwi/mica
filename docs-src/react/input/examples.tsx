import { VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="md" style={{ maxInlineSize: "var(--size-md)" }}>
      <VStack gap="2xs"><label htmlFor="di-name">Name</label><input id="di-name" type="text" placeholder="Ada Lovelace" /></VStack>
      <VStack gap="2xs"><label htmlFor="di-bio">Bio (grows as you type — field-sizing, zero JS)</label><textarea id="di-bio" placeholder="A few lines…" /></VStack>
      <VStack gap="2xs"><label htmlFor="di-off">Disabled</label><input id="di-off" type="text" disabled defaultValue="Read only-ish" /></VStack>
    </VStack>
  ),
};
