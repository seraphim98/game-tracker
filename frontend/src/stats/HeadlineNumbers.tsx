import { Card, SimpleGrid, Text } from '@mantine/core';

import type { Headlines } from './headlines';

export function HeadlineNumbers({ games, replays, playing, busiestYear }: Headlines) {
  const tiles = [
    { label: 'Games', value: games },
    { label: 'Replays', value: replays },
    { label: 'Playing now', value: playing },
    { label: 'Busiest year', value: busiestYear?.label ?? '–', detail: busiestYear && `${busiestYear.count} played` },
  ];

  return (
    <SimpleGrid cols={{ base: 2, md: 4 }}>
      {tiles.map(({ label, value, detail }) => (
        <Card key={label} withBorder padding="md" role="group" aria-label={label}>
          <Text size="sm" c="dimmed">
            {label}
          </Text>
          <Text fz={32} fw={700} lh={1.2}>
            {value}
          </Text>
          {detail && (
            <Text size="xs" c="dimmed">
              {detail}
            </Text>
          )}
        </Card>
      ))}
    </SimpleGrid>
  );
}
