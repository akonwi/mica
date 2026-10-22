import { Accordion, AccordionItem, AccordionSummary } from "@akonwi/mica/react";

export default (
  <Accordion name="faq">
    <AccordionItem value="accessible">
      <AccordionSummary>Is it accessible?</AccordionSummary>
      <p>Yes.</p>
    </AccordionItem>
    <AccordionItem value="styled">
      <AccordionSummary>Is it styled?</AccordionSummary>
      <p>Also yes.</p>
    </AccordionItem>
  </Accordion>
);
