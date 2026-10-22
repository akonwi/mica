import { Field, FieldError } from "@akonwi/mica/react";

export default (
  <Field>
    <label htmlFor="handle">Public handle</label>
    <input id="handle" required aria-describedby="handle-help" />
    <p id="handle-help">Shown on your public profile.</p>
    <FieldError id="handle-error" match="custom-error" />
    <FieldError match="value-missing">Choose a handle.</FieldError>
  </Field>
);
