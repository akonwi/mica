import { Stepper, StepperNext, StepperPrevious, StepperReset } from "@akonwi/mica/react";

export default (
  <Stepper aria-label="Choose date">
    <StepperPrevious aria-label="Previous day">←</StepperPrevious>
    <time dateTime="2026-08-21">Friday, August 21</time>
    <StepperNext aria-label="Next day">→</StepperNext>
    <StepperReset>Today</StepperReset>
  </Stepper>
);
