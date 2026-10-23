/// <reference types="@akonwi/mica/types/react" />
import { MicaModule } from "@akonwi/mica/react";

export function Settings() {
  return (
    <>
      <m-tabs>
        <nav aria-label="Settings">
          <button type="button">Profile</button>
          <button type="button">Billing</button>
        </nav>
        <section>…profile…</section>
        <section>…billing…</section>
      </m-tabs>
      <MicaModule name="tabs" />
    </>
  );
}
