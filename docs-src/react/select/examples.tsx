import { MicaModule, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="2xs" style={{ maxInlineSize: "var(--size-md)" }}>
      <label htmlFor="ds-role">Role</label>
      <select id="ds-role">
        <option>Engineer</option>
        <option>Designer</option>
        <option>Mathematician</option>
      </select>
      <MicaModule name="select" />
    </VStack>
  ),
};
