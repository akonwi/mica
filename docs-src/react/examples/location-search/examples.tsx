import { useRef, useState, type ChangeEvent } from "react";
import { Combobox, ComboboxInput, ComboboxOptions, type ComboboxOption } from "@akonwi/mica/react";

type Place = { key: string; label: string; region: string; latitude: number; longitude: number };

// Illustrative local results; no location service is contacted.
const places: Place[] = [
  { key: "paris-fr", label: "Paris", region: "Île-de-France, France", latitude: 48.8566, longitude: 2.3522 },
  { key: "paris-tx", label: "Paris", region: "Texas, United States", latitude: 33.6609, longitude: -95.5555 },
  { key: "new-york-us", label: "New York", region: "New York, United States", latitude: 40.7128, longitude: -74.006 },
];

function LocationSearch() {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [chosen, setChosen] = useState<{ option: ComboboxOption; place: Place } | null>(null);
  const request = useRef({ version: 0, timer: undefined as ReturnType<typeof setTimeout> | undefined });

  function search(text: string) {
    clearTimeout(request.current.timer);
    const version = ++request.current.version;
    const q = text.trim().toLowerCase();
    setResults([]);
    setChosen(null);
    if (q.length < 2) return setStatus("Type at least 2 characters to search.");
    setStatus("Searching…");
    request.current.timer = setTimeout(() => {
      if (version !== request.current.version) return; // a newer query won
      if (q === "error") return setStatus("Could not search locations. Change the query or try again.");
      const found = places.filter((place) => place.label.toLowerCase().includes(q) || (q === "nyc" && place.key === "new-york-us"));
      setResults(found);
      setStatus(found.length ? null : "No locations found. Try a different place name.");
    }, 600);
  }

  function type(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    // Choosing an option also fires input (so a controlled value follows);
    // only the user's own typing is a new query.
    if (event.nativeEvent.isTrusted) search(event.target.value);
  }

  function choose(option: ComboboxOption) {
    clearTimeout(request.current.timer);
    ++request.current.version;
    setStatus(null);
    setChosen({ option, place: places.find((place) => place.key === option.key)! });
  }

  function tryQuery(text: string) {
    setQuery(text);
    input.current!.focus();
    search(text);
  }

  const receipt = chosen
    ? `Selected ${chosen.place.label} · ${chosen.place.region}`
    : query.trim() ? `Typing “${query}” — no location selected.` : "No location chosen yet.";
  const payload = chosen
    ? JSON.stringify({ onOptionSelect: chosen.option, "app looks up": { latitude: chosen.place.latitude, longitude: chosen.place.longitude } }, null, 2)
    : "selection: null";

  return (
    <main>
      <span className="eyebrow">Mica / combobox example</span>
      <h1>Search for a place. Choose an exact location.</h1>
      <p>The same text field, with suggestions supplied by an app’s search service.</p>
      <div className="layout">
        <section className="surface">
          <h2>Weather location</h2>
          <p>Choose where to show your forecast.</p>
          <label htmlFor="city">City or place</label>
          <Combobox id="search" filter="manual" status={status} onOptionSelect={choose}>
            <ComboboxInput ref={input} id="city" aria-describedby="hint" autoComplete="off" placeholder="Try Paris or NYC" value={query} onChange={type} />
            <ComboboxOptions>
              {results.map((place) => <option key={place.key} value={place.label} label={place.region} data-key={place.key}>{place.label}</option>)}
            </ComboboxOptions>
          </Combobox>
          <div className="chips" aria-label="Example searches">
            {[["Paris", "Try Paris"], ["NYC", "Try NYC"], ["zzzz", "No matches"], ["error", "Search error"]].map(([text, label]) => (
              <button key={text} onClick={() => tryQuery(text)}>{label}</button>
            ))}
          </div>
          <p id="hint" className="explain">Illustrative local results with a simulated delay. No location service is contacted.</p>
          <button onClick={() => tryQuery("")}>Clear</button>
        </section>
        <section>
          <h2>What the app knows</h2>
          <p id="receipt" role="status">{receipt}</p>
          <pre id="payload">{payload}</pre>
          <div className="explain">
            <p><strong>Typing is not selecting.</strong> Writing “Paris” changes the query. Choosing a row identifies one particular Paris.</p>
            <p><strong>The name is not the ID.</strong> Both cities display “Paris,” but their keys identify different locations. The app uses that key to look up coordinates.</p>
            <p><strong>The service decides what matches.</strong> Try “NYC.” A service can return “New York,” even though that label does not contain “NYC.” Mica’s current substring filter would hide it.</p>
          </div>
        </section>
      </div>
      <div className="reference">
        <strong>Existing Mica controls</strong>
        <input aria-label="Reference text input" placeholder="Ordinary text input" style={{ maxWidth: 220 }} />
        <select aria-label="Reference select"><option>New York</option><option>Paris</option></select>
        <button>Save</button>
      </div>
      <details style={{ marginTop: 32 }}>
        <summary>API</summary>
        <p> The app fetches results and supplies keys, labels, and status text.</p>
        <pre>{`<Combobox filter="manual" status={status} onOptionSelect={({ key }) => {
  const location = resultsByKey.get(key);
  // The application owns coordinates, fetching, and saving.
}}>
  <ComboboxInput aria-label="Location" value={query} onChange={search} />
  <ComboboxOptions>
    <option value="Paris" data-key="paris-fr" label="Île-de-France, France" />
    <option value="Paris" data-key="paris-tx" label="Texas, United States" />
  </ComboboxOptions>
</Combobox>

// Choosing a result also fires the input's change (a controlled value
// follows); only event.nativeEvent.isTrusted input is a new query.`}</pre>
      </details>
    </main>
  );
}

export default { app: LocationSearch };
