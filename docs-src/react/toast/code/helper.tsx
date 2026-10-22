import { useToast } from "@akonwi/mica/react";

// useToast() loads toast.js after mount; the toast function is stable.
export default function SaveButton() {
  const toast = useToast();
  return (
    <button onClick={() => toast("Saved", { description: "Your changes are safe.",
                                             variant: "success", duration: 4000 })}>
      Save
    </button>
  );
}
