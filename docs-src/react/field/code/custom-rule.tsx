import { Field, FieldError } from "@akonwi/mica/react";

function validateHandle(handle: HTMLInputElement | null) {
  handle?.setCustomValidity(
    handle.value.trim().toLowerCase() === "admin"
      ? "That handle is reserved. Choose another."
      : "",
  );
}

// The ref computes the rule once for the initial value. onInputCapture,
// not onInput: React handles onInput at its root, after <Field> has seen
// the event; the capture phase reaches the root first.
export default function HandleField() {
  return (
    <Field>
      <label htmlFor="handle">Public handle</label>
      <input
        id="handle"
        required
        ref={validateHandle}
        onInputCapture={(event) => validateHandle(event.currentTarget)}
      />
      <FieldError match="custom-error" />
    </Field>
  );
}
