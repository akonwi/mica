// Native elements: no components, plain JSX.
export default {
  table: (
    <table>
      <caption>Horizontal borders only; hover a row; numerals are tabular.</caption>
      <thead><tr><th>Element</th><th>Level</th><th>JS</th></tr></thead>
      <tbody>
        <tr><td>m-vstack</td><td>CSS-only</td><td>none</td></tr>
        <tr><td>dialog</td><td>native behavior</td><td>none</td></tr>
        <tr><td>m-field</td><td>JS-enhanced</td><td>one module</td></tr>
      </tbody>
    </table>
  ),
  example: (
    <>
      <p style={{ margin: 0 }}>Inline <code>code</code> gets a chip; press <kbd>⌘</kbd><kbd>K</kbd>. Below, a thematic break.</p>
      <hr />
      <blockquote>Delete the stylesheet and it still works.</blockquote>
    </>
  ),
};
