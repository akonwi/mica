import { BreadcrumbCurrent, BreadcrumbOverflow, Breadcrumbs } from "@akonwi/mica/react";

// <BreadcrumbOverflow> loads breadcrumbs.js on the client.
export default (
  <Breadcrumbs aria-label="Breadcrumb">
    <BreadcrumbOverflow label="Show ancestor pages">
      <li><a href="/">Workspace</a></li>
      <li><a href="/team">Design team</a></li>
    </BreadcrumbOverflow>
    <li><a href="/projects">Projects</a></li>
    <li><BreadcrumbCurrent>Website refresh</BreadcrumbCurrent></li>
  </Breadcrumbs>
);
