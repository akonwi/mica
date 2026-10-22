import { Field, FieldError } from "@akonwi/mica/react";

export default (
  <Field>
    <label htmlFor="email">Email</label>
    <input id="email" type="email" required />
    <FieldError match="value-missing">Email is required.</FieldError>
    <FieldError match="type-mismatch">Not a valid email.</FieldError>
    <FieldError /> {/* catch-all: browser's own message */}
  </Field>
);
