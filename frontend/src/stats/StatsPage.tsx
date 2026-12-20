import { Alert, Loader, Stack, Text, Title } from '@mantine/core';

import { usePlaythroughs } from '../playthroughs/usePlaythroughs';
import { StatsCharts } from './StatsCharts';

export function StatsPage() {
  const { data, error, isPending } = usePlaythroughs();

  return (
    <Stack gap="lg">
      <Title order={1} size="h2">
        Stats
      </Title>
      {isPending && <Loader aria-label="Loading stats" />}
      {error && (
        <Alert color="red" title="Your games couldn't be loaded">
          {error.message}
        </Alert>
      )}
      {data?.length === 0 && <Text>Add some games to see your stats.</Text>}
      {data && data.length > 0 && <StatsCharts playthroughs={data} />}
    </Stack>
  );
}
