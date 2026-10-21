// Code-split section: on the client its Suspense boundary hydrates after
// the root commits — after avatar.js may already have upgraded its avatar.
import { Avatar } from "@akonwi/mica/react";

export default function Late() {
  return <Avatar id="late" blobatar="late-seed" role="img" aria-label="Late hydration">LH</Avatar>;
}
