import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Button, Field, FieldError, HStack, VStack } from "@akonwi/mica/react";

// Rules run in onInputCapture: React delegates onInput to the root, which
// m-field (inside it) hears first; the capture phase reaches the root
// before the event reaches m-field.

function validateHandle(handle: HTMLInputElement | null) {
  handle?.setCustomValidity(handle.value.trim().toLowerCase() === "admin" ? "That handle is reserved. Choose another." : "");
}

function CustomValidation() {
  const [status, setStatus] = useState("");
  return (
    <form id="custom-form" onSubmit={(event) => { event.preventDefault(); setStatus("Handle is valid."); }}>
      <VStack gap="md">
        <Field>
          <label htmlFor="handle">Public handle</label>
          <input
            id="handle"
            required
            aria-describedby="handle-help"
            ref={validateHandle}
            onInputCapture={(event) => { validateHandle(event.currentTarget); setStatus(""); }}
          />
          <small id="handle-help">“admin” is reserved. Try it, submit, then change the value.</small>
          <FieldError match="value-missing">Choose a handle.</FieldError>
          <FieldError match="custom-error" />
        </Field>
        <HStack><button>Check handle</button></HStack>
        <p role="status" id="custom-status">{status}</p>
      </VStack>
    </form>
  );
}

function DependentDates() {
  const start = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const validateDates = () => {
    const [from, to] = [start.current!.value, end.current!.value];
    end.current!.setCustomValidity(from && to && to < from ? "End date must be on or after the start date." : "");
  };
  useLayoutEffect(validateDates, []);
  return (
    <form id="dates-form" onSubmit={(event) => { event.preventDefault(); setStatus("Dates are valid."); }}>
      <VStack gap="md">
        <Field>
          <label htmlFor="start">Start date</label>
          <input
            id="start"
            ref={start}
            type="date"
            required
            onInputCapture={() => {
              validateDates();
              // Refresh an already displayed error on the dependent field.
              end.current!.dispatchEvent(new Event("input", { bubbles: true }));
            }}
          />
          <FieldError>Choose a start date.</FieldError>
        </Field>
        <Field>
          <label htmlFor="end">End date</label>
          <input id="end" ref={end} type="date" required aria-describedby="end-help" onInputCapture={() => { validateDates(); setStatus(""); }} />
          <small id="end-help">The end must be on or after the start. Changing either date recomputes the rule.</small>
          <FieldError match="value-missing">Choose an end date.</FieldError>
          <FieldError match="custom-error" />
        </Field>
        <HStack><button>Check dates</button></HStack>
        <p role="status" id="dates-status">{status}</p>
      </VStack>
    </form>
  );
}

// Replace this simulation with your application's request.
const saveEmail = (email: string) =>
  new Promise<{ email?: string }>((resolve) =>
    setTimeout(() => resolve(email.toLowerCase() === "taken@example.com" ? { email: "This email is already in use." } : {}), 600),
  );

function ServerErrors() {
  const email = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const requestRevision = ++revision.current;
    setSaving(true);
    setStatus("Saving…");
    try {
      const errors = await saveEmail(email.current!.value);
      if (requestRevision !== revision.current) return;
      if (errors.email) {
        email.current!.setCustomValidity(errors.email);
        setStatus("Please correct the email field.");
        form.reportValidity(); // Show inline error and focus the first invalid field.
      } else {
        setStatus("Email saved in this demo.");
      }
    } catch {
      if (requestRevision === revision.current) setStatus("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <p>This example simulates a server response with a short delay.</p>
      <form id="server-form" onSubmit={submit}>
        <VStack gap="md">
          <Field>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              ref={email}
              type="email"
              required
              aria-describedby="email-help"
              onInputCapture={(event) => {
                ++revision.current;
                event.currentTarget.setCustomValidity("");
                setStatus("");
              }}
            />
            <small id="email-help">Use taken@example.com to receive a field error. Editing while a response is pending discards it.</small>
            <FieldError match="value-missing">Enter your email.</FieldError>
            <FieldError match="type-mismatch">Enter a valid email address.</FieldError>
            <FieldError match="custom-error" />
          </Field>
          <HStack><button id="save" disabled={saving}>Save email</button></HStack>
          <p role="status" id="server-status">{status}</p>
        </VStack>
      </form>
    </>
  );
}

export default {
  example: (
    <form onSubmit={(event) => event.preventDefault()}>
      <VStack gap="md" style={{ maxInlineSize: "var(--size-md)" }}>
        <Field>
          <label htmlFor="dv-email">Email (submit empty, then type)</label>
          <input id="dv-email" type="email" required placeholder="ada@example.com" />
          <FieldError match="value-missing">Email is required.</FieldError>
          <FieldError match="type-mismatch">That doesn't look like an email address.</FieldError>
        </Field>
        <HStack gap="sm"><Button variant="primary" type="submit">Submit</Button></HStack>
      </VStack>
    </form>
  ),
  custom: CustomValidation,
  dates: DependentDates,
  server: ServerErrors,
};
