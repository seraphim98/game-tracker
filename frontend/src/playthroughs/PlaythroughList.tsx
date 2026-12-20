import { Badge, Button, Group, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';

import type { Playthrough } from '../api/Playthrough';
import { filterPlaythroughs } from './filterPlaythroughs';
import { groupBySeries } from './groupBySeries';
import { groupByYear } from './groupByYear';
import { ListControls } from './ListControls';
import { defaultListOptions, noFilters } from './ListOptions';
import { PlaythroughGrid } from './PlaythroughGrid';
import { playthroughYears } from './playthroughYears';
import { sortPlaythroughs } from './sortPlaythroughs';

interface PlaythroughListProps {
  playthroughs: Playthrough[];
  onOpen: (playthrough: Playthrough) => void;
}

export function PlaythroughList({ playthroughs, onOpen }: PlaythroughListProps) {
  const [options, setOptions] = useState(defaultListOptions);
  const years = [...new Set(playthroughs.flatMap(playthroughYears))].sort().reverse();
  const visible = sortPlaythroughs(filterPlaythroughs(playthroughs, options), options.sort);
  const groups =
    options.groupBy === 'series' ? groupBySeries(visible, playthroughs) : groupByYear(visible, options.sort);

  return (
    <Stack gap="lg">
      <ListControls options={options} years={years} onChange={setOptions} />
      <Text size="sm" c="dimmed" role="status">
        Showing {visible.length} of {playthroughs.length}
      </Text>
      {visible.length === 0 && (
        <Group>
          <Text>Nothing matches.</Text>
          <Button variant="light" onClick={() => setOptions({ ...options, ...noFilters })}>
            Clear filters
          </Button>
        </Group>
      )}
      {options.groupBy === 'none' ? (
        <PlaythroughGrid playthroughs={visible} onOpen={onOpen} />
      ) : (
        groups.map((group) => (
          <Stack key={group.title} component="section" aria-label={group.title} gap="sm">
            <Group gap="xs">
              <Title order={2} size="h4">
                {group.title}
              </Title>
              <Badge variant="default">{group.playthroughs.length}</Badge>
            </Group>
            <PlaythroughGrid playthroughs={group.playthroughs} onOpen={onOpen} />
          </Stack>
        ))
      )}
    </Stack>
  );
}
