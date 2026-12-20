import { Group, Select, Switch, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';

import type { ListOptions } from './ListOptions';
import { playthroughStatuses } from './playthroughStatus';

interface ListControlsProps {
  options: ListOptions;
  years: string[];
  onChange: (options: ListOptions) => void;
}

export function ListControls({ options, years, onChange }: ListControlsProps) {
  const change = (changes: Partial<ListOptions>) => onChange({ ...options, ...changes });

  return (
    <Group gap="sm" align="center">
      <TextInput
        aria-label="Search my games"
        placeholder="Search name or series"
        leftSection={<IconSearch size={16} />}
        flex="1 1 220px"
        value={options.search}
        onChange={(event) => change({ search: event.currentTarget.value })}
      />
      <Select
        aria-label="Status"
        placeholder="Any status"
        clearable
        w={150}
        data={playthroughStatuses}
        value={options.status}
        onChange={(status) => change({ status })}
      />
      <Select
        aria-label="Year"
        placeholder="Any year"
        clearable
        w={130}
        data={years}
        value={options.year}
        onChange={(year) => change({ year })}
      />
      <Select
        aria-label="Sort"
        allowDeselect={false}
        w={150}
        data={[
          { value: 'newest', label: 'Newest first' },
          { value: 'oldest', label: 'Oldest first' },
          { value: 'name', label: 'Name' },
        ]}
        value={options.sort}
        onChange={(sort) => change({ sort: sort ?? 'newest' })}
      />
      <Switch
        label="Group by series"
        checked={options.groupBySeries}
        onChange={(event) => change({ groupBySeries: event.currentTarget.checked })}
      />
    </Group>
  );
}
