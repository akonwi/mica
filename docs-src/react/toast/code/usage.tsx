// An authored toast is plain markup: no component. Load toast.js with
// <MicaModule name="toast" /> for stacking and auto-dismiss.
export default (
  <m-toast id="saved" popover="manual" variant="success" role="status">
    <button className="close" popoverTarget="saved"
            popoverTargetAction="hide" aria-label="Dismiss">✕</button>
    <b>Saved</b>
    <span>Your changes are safe.</span>
  </m-toast>
);
