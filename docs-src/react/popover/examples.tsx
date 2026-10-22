import { HStack, Popover, PopoverClose, PopoverContent, PopoverMenu, PopoverTrigger, VStack } from "@akonwi/mica/react";

// Each panel sits beside its trigger; a closed popover takes no space.
export default {
  example: (
    <HStack gap="sm" wrap>
      <Popover id="dp-menu">
        <PopoverTrigger>Menu</PopoverTrigger>
        <PopoverMenu>
          <PopoverClose>Edit</PopoverClose>
          <PopoverClose>Duplicate</PopoverClose>
          <hr />
          <PopoverClose data-variant="danger">Delete</PopoverClose>
        </PopoverMenu>
      </Popover>
      <Popover id="dp-pop">
        <PopoverTrigger>Popover</PopoverTrigger>
        <PopoverContent>
          <VStack gap="2xs">
            <b>Anchored panel</b>
            <span>Light dismiss, Esc, toggling: all the browser. Anchored to the invoker where anchor positioning exists.</span>
          </VStack>
        </PopoverContent>
      </Popover>
      <button data-tip="Saved to your library" aria-label="Tooltip demo">Hover me</button>
    </HStack>
  ),
};
