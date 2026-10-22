import { useLayoutEffect, useRef } from "react";
import { Field, FieldError } from "@akonwi/mica/react";

export default function DateRange() {
  const start = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLInputElement>(null);
  function validateDates() {
    const [from, to] = [start.current!.value, end.current!.value];
    end.current!.setCustomValidity(
      from && to && to < from ? "End date must be on or after the start date." : "",
    );
  }
  useLayoutEffect(validateDates, []);
  return (
    <>
      <Field>
        <label htmlFor="start">Start date</label>
        <input
          id="start" ref={start} type="date" required
          onInputCapture={() => {
            validateDates();
            end.current!.dispatchEvent(new Event("input", { bubbles: true }));
          }}
        />
        <FieldError>Choose a start date.</FieldError>
      </Field>
      <Field>
        <label htmlFor="end">End date</label>
        <input id="end" ref={end} type="date" required onInputCapture={validateDates} />
        <FieldError match="value-missing">Choose an end date.</FieldError>
        <FieldError match="custom-error" />
      </Field>
    </>
  );
}
