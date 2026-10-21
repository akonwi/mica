// Field validation: m-field groups one native field with declarative
// m-error messages; field.js (loaded on the client) suppresses native
// bubbles, activates the matching error, and wires aria-invalid and
// aria-describedby. Native constraints stay the source of validity.
// Server-component safe; the module loads through a client island.

import type { HostProps } from "./internal/types.js";
import { MicaModule } from "./internal/modules.js";

export type ValidityMatch =
  | "value-missing"
  | "type-mismatch"
  | "pattern-mismatch"
  | "too-long"
  | "too-short"
  | "range-underflow"
  | "range-overflow"
  | "step-mismatch"
  | "bad-input"
  | "custom-error";

export type FieldProps = HostProps;
/** Contains one input, textarea, or select (author it, with its label) and FieldErrors. */
export function Field(props: FieldProps) {
  return (
    <>
      <m-field {...props} />
      <MicaModule name="field" />
    </>
  );
}

export type FieldErrorProps = HostProps<{
  /** Validity cause this message covers. Omit for the catch-all; leave a catch-all empty for the browser's message. */
  match?: ValidityMatch;
}>;
export function FieldError(props: FieldErrorProps) {
  return <m-error {...props} />;
}
