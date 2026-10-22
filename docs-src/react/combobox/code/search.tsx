import { Combobox, ComboboxInput, ComboboxOptions } from "@akonwi/mica/react";

// status: your live message (loading, no results, errors), or null when idle.
export default (
  <Combobox filter="manual" status="Searching…">
    <ComboboxInput aria-label="Location" />
    <ComboboxOptions>
      <option value="Paris" data-key="paris-fr" label="Île-de-France, France" />
      <option value="Paris" data-key="paris-tx" label="Texas, United States" />
    </ComboboxOptions>
  </Combobox>
);

// parity: the input and datalist pair by a generated id.
export const parity = { names: ["id", "list"] };
