import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export default function Template4Page() {
  return (
    <VStack as="main" gap={3} padding={6}>
      <Heading level={1}>Template 4</Heading>
      <Text as="p" color="secondary">
        Placeholder route for restaurant template 4.
      </Text>
    </VStack>
  );
}
