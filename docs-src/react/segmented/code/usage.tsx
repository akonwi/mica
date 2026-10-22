import { Segmented, SegmentedOption } from "@akonwi/mica/react";

export default (
  <fieldset>
    <legend>View</legend>
    <Segmented name="view" defaultValue="list">
      <SegmentedOption value="list">List</SegmentedOption>
      <SegmentedOption value="grid">Grid</SegmentedOption>
    </Segmented>
  </fieldset>
);
