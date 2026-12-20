import { Button, Group, Select, SimpleGrid, Stack, TextInput } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAdjustmentsHorizontal, IconSearch } from '@tabler/icons-react';

import { useIsWideScreen } from '../layout/useIsWideScreen';
import type { ListOptions } from './ListOptions';
import { playthroughStatuses } from './playthroughStatus';

interface ListControlsProps {
  options: ListOptions;
  years: string[];
  onChange: (options: ListOptions) => void;
}

export function ListControls({ options, years, onChange }: ListControlsProps) {
  const isWide = useIsWideScreen();
  const [filtersOpen, filters] = useDisclosure(false);
  const filtersInUse = [options.status, options.year].filter((filter) => filter !== null).length;
  const change = (changes: Partial<ListOptions>) => onChange({ ...options, ...changes });

  const search = (
    <TextInput
      aria-label="Search my games"
      placeholder="Search name or series"
      leftSection={<IconSearch size={16} />}
      flex="1 1 200px"
      miw={0}
      value={options.search}
      onChange={(event) => change({ search: event.currentTarget.value })}
    />
  );

  const choices = (
    <>
      <Select
        aria-label="Status"
        placeholder="Any status"
        clearable
        w={isWide ? 140 : undefined}
        data={playthroughStatuses}
        value={options.status}
        onChange={(status) => change({ status })}
      />
      <Select
        aria-label="Year"
        placeholder="Any year"
        clearable
        w={isWide ? 120 : undefined}
        data={years}
        value={options.year}
        onChange={(year) => change({ year })}
      />
      <Select
        aria-label="Sort"
        allowDeselect={false}
        w={isWide ? 140 : undefined}
        data={[
          { value: 'newest', label: 'Newest first' },
          { value: 'oldest', label: 'Oldest first' },
          { value: 'name', label: 'Name' },
        ]}
        value={options.sort}
        onChange={(sort) => change({ sort: sort ?? 'newest' })}
      />
      <Select
        aria-label="Group"
        allowDeselect={false}
        w={isWide ? 160 : undefined}
        data={[
          { value: 'year', label: 'Group by year' },
          { value: 'series', label: 'Group by series' },
          { value: 'none', label: 'No groups' },
        ]}
        value={options.groupBy}
        onChange={(groupBy) => change({ groupBy: groupBy ?? 'year' })}
      />
    </>
  );

  if (isWide) {
    return (
      <Group gap="sm">
        {search}
        {choices}
      </Group>
    );
  }

  return (
    <Stack gap="sm">
      <Group gap="sm" wrap="nowrap">
        {search}
        <Button
          variant={filtersInUse > 0 ? 'light' : 'default'}
          leftSection={<IconAdjustmentsHorizontal size={16} />}
          aria-expanded={filtersOpen}
          onClick={filters.toggle}
        >
          {filtersInUse > 0 ? `Filter (${filtersInUse})` : 'Filter'}
        </Button>
      </Group>
      {filtersOpen && (
        <SimpleGrid cols={2} spacing="sm">
          {choices}
        </SimpleGrid>
      )}
    </Stack>
  );
}
