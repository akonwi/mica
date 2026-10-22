import { Stepper, StepperNext, StepperPrevious, StepperReset, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="sm" style={{ inlineSize: "min(100%, 24.375rem)" }}>
      <Stepper aria-label="Choose date">
        <StepperPrevious aria-label="Previous day">←</StepperPrevious>
        <time dateTime="2026-08-21">Friday, August 21</time>
        <StepperNext aria-label="Next day">→</StepperNext>
        <StepperReset>Today</StepperReset>
      </Stepper>
      <Stepper aria-label="Choose current date">
        <StepperPrevious aria-label="Previous day">←</StepperPrevious>
        <time dateTime="2026-08-23" aria-current="date">Today, August 23</time>
        <StepperNext aria-label="Next day" disabled>→</StepperNext>
        <StepperReset disabled>Today</StepperReset>
      </Stepper>
      <Stepper aria-label="Choose competition round">
        <StepperPrevious aria-label="Previous round">←</StepperPrevious>
        <span aria-current="step">Championship quarterfinals</span>
        <StepperNext aria-label="Next round">→</StepperNext>
      </Stepper>
    </VStack>
  ),
};
