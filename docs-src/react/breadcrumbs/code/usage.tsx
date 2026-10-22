import { BreadcrumbCurrent, Breadcrumbs } from "@akonwi/mica/react";

export default (
  <Breadcrumbs aria-label="Breadcrumb">
    <li><a href="/projects">Projects</a></li>
    <li><BreadcrumbCurrent>Website refresh</BreadcrumbCurrent></li>
  </Breadcrumbs>
);
