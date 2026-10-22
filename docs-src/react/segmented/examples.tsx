import { Segmented, SegmentedOption } from "@akonwi/mica/react";

export default {
  example: (
    <fieldset>
      <legend>Leaderboard period</legend>
      <Segmented name="period" defaultValue="week">
        <SegmentedOption value="week">Week</SegmentedOption>
        <SegmentedOption value="month">Month</SegmentedOption>
        <SegmentedOption value="season">Season</SegmentedOption>
        <SegmentedOption value="career" disabled>Career</SegmentedOption>
      </Segmented>
    </fieldset>
  ),
};
