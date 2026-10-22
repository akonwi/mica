import { Accordion, AccordionItem, AccordionSummary } from "@akonwi/mica/react";

export default {
  example: (
    <div style={{ inlineSize: "100%" }}>
      <Accordion name="dacc" defaultValue="accessible">
        <AccordionItem value="accessible">
          <AccordionSummary>Is it accessible?</AccordionSummary>
          <p>Yes. It is a native disclosure element; AT support comes with it.</p>
        </AccordionItem>
        <AccordionItem value="styled">
          <AccordionSummary>Is it styled?</AccordionSummary>
          <p>Border-per-item, rotating chevron, hover underline — the shadcn look.</p>
        </AccordionItem>
        <AccordionItem value="animated">
          <AccordionSummary>Is it animated?</AccordionSummary>
          <p>Height eases via interpolate-size where supported; instant elsewhere.</p>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
