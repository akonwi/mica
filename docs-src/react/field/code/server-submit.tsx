import { useRef, useState, type FormEvent } from "react";
import { Field, FieldError } from "@akonwi/mica/react";

// Application function: resolves with field errors (empty on success).
declare function saveEmail(email: string): Promise<{ email?: string }>;

export default function EmailForm() {
  const email = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const [saveStatus, setSaveStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const requestRevision = ++revision.current;
    try {
      const errors = await saveEmail(email.current!.value);
      if (requestRevision !== revision.current) return; // Ignore stale responses.
      if (errors.email) {
        email.current!.setCustomValidity(errors.email);
        form.reportValidity();
      }
    } catch {
      if (requestRevision === revision.current) {
        setSaveStatus("Could not save. Please try again.");
      }
    }
  }
  return (
    <form onSubmit={submit}>
      <Field>
        <label htmlFor="email">Email</label>
        <input
          id="email" ref={email} type="email" required
          onInputCapture={(event) => {
            ++revision.current;
            event.currentTarget.setCustomValidity("");
          }}
        />
        <FieldError match="custom-error" />
      </Field>
      <p role="status">{saveStatus}</p>
    </form>
  );
}
