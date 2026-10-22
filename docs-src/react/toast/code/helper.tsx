import { toast } from "@akonwi/mica/react";

// toast() loads toast.js on first use, in the browser.
export default function SaveButton() {
  return (
    <button onClick={() => toast("Saved", { description: "Your changes are safe.",
                                             variant: "success", duration: 4000 })}>
      Save
    </button>
  );
}
