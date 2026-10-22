import { Skeleton, VStack } from "@akonwi/mica/react";

export default (
  <>
    <span id="profile-loading" role="status" data-visually-hidden="">
      Loading profile
    </span>

    <div aria-busy="true" aria-describedby="profile-loading">
      <VStack gap="xs" aria-hidden="true">
        <Skeleton style={{ "--skeleton-width": "62%" }} />
        <Skeleton />
        <Skeleton style={{ "--skeleton-width": "42%" }} />
      </VStack>
    </div>
  </>
);
