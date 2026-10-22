import { Stat, StatGrid, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="lg">
      <VStack gap="sm">
        <h3>Team snapshot</h3>
        <StatGrid>
          <Stat><dt>Position</dt><dd><span>3rd</span><small>Eastern Conference</small></dd></Stat>
          <Stat><dt>Played</dt><dd><data value="24">24</data><small>League matches</small></dd></Stat>
          <Stat><dt>Wins</dt><dd><data value="14">14</data><small>58% win rate</small></dd></Stat>
          <Stat><dt>Goal difference</dt><dd><data value="18">+18</data></dd></Stat>
          <Stat><dt>Next match</dt><dd><time dateTime="2026-08-29">Aug 29</time><small>vs. Northbridge</small></dd></Stat>
        </StatGrid>
      </VStack>
      <VStack gap="sm" style={{ inlineSize: "min(100%, 22rem)" }}>
        <h3>Player snapshot</h3>
        <StatGrid>
          <Stat><dt>Appearances</dt><dd><data value="17">17</data><small>Season total</small></dd></Stat>
          <Stat><dt>Minutes</dt><dd><data value="1284">1,284</data><small>All competitions</small></dd></Stat>
          <Stat><dt>Goals</dt><dd><data value="8">8</data></dd></Stat>
          <Stat><dt>Assists</dt><dd><data value="11">11</data></dd></Stat>
          <Stat><dt>Primary role</dt><dd><span>Attacking midfielder</span><small>Most-used position</small></dd></Stat>
          <Stat><dt>Availability</dt><dd><span>Available</span><small>Last updated today</small></dd></Stat>
        </StatGrid>
      </VStack>
    </VStack>
  ),
};
