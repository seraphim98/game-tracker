import { Alert, Loader, Text } from '@mantine/core';
import type { ReactNode } from 'react';

import type { Playthrough } from '../api/Playthrough';
import { PageLayout } from '../layout/PageLayout';
import { usePlaythroughs } from './usePlaythroughs';

interface WithPlaythroughsProps {
  emptyMessage: string;
  children: (playthroughs: Playthrough[]) => ReactNode;
}

/** Shows a page once the playthroughs have loaded, if there are any. */
export function WithPlaythroughs({ emptyMessage, children }: WithPlaythroughsProps) {
  const { data, error, isPending } = usePlaythroughs();

  if (data && data.length > 0) {
    return children(data);
  }

  return (
    <PageLayout sidebar={null}>
      {isPending && <Loader aria-label="Loading games" />}
      {error && (
        <Alert color="red" variant="white" title="Your games couldn't be loaded">
          {error.message}
        </Alert>
      )}
      {data && <Text>{emptyMessage}</Text>}
    </PageLayout>
  );
}
