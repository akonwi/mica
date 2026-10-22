import { Avatar, HStack, VStack } from "@akonwi/mica/react";

export default {
  example: (
    <VStack gap="md">
      <HStack gap="sm" wrap>
        <span className="sample"><Avatar role="img" aria-label="Akonwi Ngoh">AN</Avatar><span>Initials</span></span>
        <span className="sample"><Avatar role="img" blobatar="akonwi" aria-label="Akonwi Ngoh">AN</Avatar><span>Blobatar</span></span>
        <span className="sample"><Avatar role="img" blobatar="ada" aria-label="Ada Lovelace">AL</Avatar><span>Seed variant</span></span>
        <span className="sample"><Avatar role="img" blobatar="grace" contained aria-label="Grace Hopper">GH</Avatar><span>Contained</span></span>
        <span className="sample"><Avatar role="img" blobatar="mica" style={{ "--avatar-size": "4rem" }} aria-label="Mica">MI</Avatar><span>Custom size</span></span>
        <span className="sample"><Avatar><img src="https://picsum.photos/seed/mica-avatar/160/100" alt="Photo avatar example" /></Avatar><span>Image</span></span>
      </HStack>
      <HStack gap="sm">
        <Avatar blobatar="akonwi-profile" aria-hidden="true">AN</Avatar>
        <VStack gap="none"><b>Akonwi Ngoh</b><small>akonwi@example.com</small></VStack>
      </HStack>
    </VStack>
  ),
};
