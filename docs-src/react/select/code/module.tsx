// A native select has no component, so opt in to select.js where you
// render one (or once in your layout). It renders nothing and loads the
// module on the client.
import { MicaModule } from "@akonwi/mica/react";

export default <MicaModule name="select" />;
