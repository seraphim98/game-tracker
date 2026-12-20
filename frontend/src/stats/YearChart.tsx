import { LineChart } from '@mantine/charts';
import { Button, Table, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

import { chartColour } from './chartColour';
import type { Count } from './Count';

export function YearChart({ years }: { years: Count[] }) {
  const [showNumbers, numbers] = useDisclosure(false);

  if (years.length === 0) {
    return <Text size="sm">Add a date or year to a game to see this.</Text>;
  }

  return (
    <>
      <div aria-hidden>
        <LineChart
          h={260}
          data={years}
          dataKey="label"
          series={[{ name: 'count', label: 'Games', color: chartColour }]}
          curveType="linear"
          strokeWidth={2}
          dotProps={{ r: 4 }}
          tickLine="none"
          yAxisProps={{ allowDecimals: false, width: 32 }}
          xAxisProps={{ minTickGap: 16, padding: { left: 12, right: 12 } }}
        />
      </div>
      <Button variant="subtle" size="compact-sm" mt="sm" aria-expanded={showNumbers} onClick={numbers.toggle}>
        {showNumbers ? 'Hide numbers' : 'Show numbers'}
      </Button>
      {showNumbers && (
        <Table mt="xs" maw={240}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Year</Table.Th>
              <Table.Th ta="right">Games</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {years.toReversed().map(({ label, count }) => (
              <Table.Tr key={label}>
                <Table.Td>{label}</Table.Td>
                <Table.Td ta="right">{count}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </>
  );
}
