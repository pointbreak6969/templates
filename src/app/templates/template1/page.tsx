import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export default function Template1Page() {
  return (
    <VStack as="main" gap={3} padding={6}>
      <Heading level={1}>Template 1</Heading>
      <Text as="p" color="secondary">
        Placeholder route for restaurant template 1.
      </Text>
    </VStack>
  );
}
