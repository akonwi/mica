import { HStack, Skeleton, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="lg">
      <span id="profile-loading" role="status" data-visually-hidden="">Loading profile</span>
      <div aria-busy="true" aria-describedby="profile-loading" style={{ inlineSize: "min(100%, 22rem)" }}>
        <HStack gap="sm" align="center" aria-hidden="true">
          <Skeleton style={{ "--skeleton-width": "3.5rem", "--skeleton-height": "3.5rem" }} />
          <VStack gap="xs" style={{ flex: 1 }}>
            <Skeleton style={{ "--skeleton-width": "62%" }} />
            <Skeleton />
            <Skeleton style={{ "--skeleton-width": "42%" }} />
          </VStack>
        </HStack>
      </div>
      <span id="article-loading" role="status" data-visually-hidden="">Loading article</span>
      <div aria-busy="true" aria-describedby="article-loading" style={{ inlineSize: "min(100%, 22rem)" }}>
        <VStack gap="sm" aria-hidden="true">
          <Skeleton style={{ "--skeleton-height": "8rem" }} />
          <Skeleton style={{ "--skeleton-width": "84%" }} />
          <Skeleton />
          <Skeleton style={{ "--skeleton-width": "68%" }} />
        </VStack>
      </div>
    </VStack>
  ),
};
