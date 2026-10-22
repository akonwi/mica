import { Combobox, ComboboxInput, ComboboxOptions, type ComboboxOption } from "@akonwi/mica/react";

declare const resultsByKey: Map<string, { latitude: number; longitude: number }>;

export default function Location() {
  function choose({ key }: ComboboxOption) {
    const location = resultsByKey.get(key);
    // value is the text written into the input.
  }
  return (
    <Combobox filter="manual" onOptionSelect={choose}>
      <ComboboxInput aria-label="Location" />
      <ComboboxOptions>…</ComboboxOptions>
    </Combobox>
  );
}
