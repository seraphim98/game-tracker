import { AspectRatio, Center, Image, Text } from '@mantine/core';

interface CoverArtProps {
  name: string;
  url: string | null;
}

export function CoverArt({ name, url }: CoverArtProps) {
  return (
    <AspectRatio ratio={3 / 4}>
      {url ? (
        <Image src={url} alt="" loading="lazy" />
      ) : (
        <Center bg="var(--mantine-color-default-hover)" aria-hidden>
          <Text size="xl" c="dimmed">
            {name.charAt(0).toUpperCase()}
          </Text>
        </Center>
      )}
    </AspectRatio>
  );
}
