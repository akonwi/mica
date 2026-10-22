import { Combobox, ComboboxInput, ComboboxOptions } from "@akonwi/mica/react";

const languages = ["Ard", "C", "Go", "JavaScript", "Python", "Rust", "Swift", "Zig"];

export default {
  example: (
    <Combobox style={{ maxInlineSize: "var(--size-md)" }}>
      <ComboboxInput placeholder="Pick a language…" aria-label="Language" />
      <ComboboxOptions>{languages.map((name) => <option key={name}>{name}</option>)}</ComboboxOptions>
    </Combobox>
  ),
};
