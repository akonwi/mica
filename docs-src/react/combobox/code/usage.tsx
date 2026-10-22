import { Combobox, ComboboxInput, ComboboxOptions } from "@akonwi/mica/react";

export default (
  <Combobox>
    <ComboboxInput placeholder="Language…" />
    <ComboboxOptions>
      <option>Ard</option>
      <option>Go</option>
    </ComboboxOptions>
  </Combobox>
);

// parity: the input and datalist pair by a generated id.
export const parity = { names: ["id", "list"] };
