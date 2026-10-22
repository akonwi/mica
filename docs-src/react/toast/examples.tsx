import { HStack, MicaModule } from "@akonwi/mica/react";

const positions = ["bottom-right", "bottom-left", "bottom-center", "top-right", "top-left", "top-center"];

export default {
  example: (
    <>
      <HStack gap="sm" wrap>
        <button popoverTarget="dt-a" popoverTargetAction="show">Show toast</button>
        <button popoverTarget="dt-b" popoverTargetAction="show">Success toast</button>
        <label htmlFor="toast-pos">--toast-position</label>
        <select id="toast-pos" onChange={(event) => document.documentElement.style.setProperty("--toast-position", event.target.value)}>
          {positions.map((position) => <option key={position}>{position}</option>)}
        </select>
      </HStack>
      <m-toast id="dt-a" popover="manual" role="status" duration="0">
        <button className="close" popoverTarget="dt-a" popoverTargetAction="hide" aria-label="Dismiss">✕</button>
        <b>Heads up</b>
        <span>Manual popovers survive light dismiss; the X dismisses.</span>
      </m-toast>
      <m-toast id="dt-b" popover="manual" variant="success" role="status">
        <button className="close" popoverTarget="dt-b" popoverTargetAction="hide" aria-label="Dismiss">✕</button>
        <b>Saved</b>
        <span>Your changes are safe.</span>
      </m-toast>
      <MicaModule name="toast" />
    </>
  ),
};
