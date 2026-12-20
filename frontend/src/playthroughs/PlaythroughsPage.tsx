import { Alert, Button, Container, Group, Loader, Modal, SimpleGrid, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from 'react-oidc-context';

import { useApi } from '../api/ApiContext';
import type { Playthrough } from '../api/Playthrough';
import { PlaythroughCard } from './PlaythroughCard';
import { PlaythroughForm } from './PlaythroughForm';

export function PlaythroughsPage() {
  const auth = useAuth();
  const api = useApi();
  const [editing, setEditing] = useState<Playthrough | 'new' | null>(null);
  const { data, error, isPending } = useQuery({
    queryKey: ['playthroughs'],
    queryFn: () => api.listPlaythroughs(),
  });

  const close = () => setEditing(null);

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="lg">
        <Title order={1} size="h2">
          Game Tracker
        </Title>
        <Group>
          <Text size="sm" c="dimmed">
            {auth.user?.profile.preferred_username}
          </Text>
          <Button variant="default" onClick={() => void auth.signoutRedirect()}>
            Log out
          </Button>
          <Button onClick={() => setEditing('new')}>Add game</Button>
        </Group>
      </Group>

      {isPending && <Loader aria-label="Loading games" />}
      {error && (
        <Alert color="red" title="Your games couldn't be loaded">
          {error.message}
        </Alert>
      )}
      {data?.length === 0 && <Text>No games yet. Add the first one you remember playing.</Text>}
      {data && (
        <SimpleGrid cols={{ base: 2, xs: 3, sm: 4, lg: 6 }}>
          {data.map((playthrough) => (
            <PlaythroughCard key={playthrough.id} playthrough={playthrough} onEdit={setEditing} />
          ))}
        </SimpleGrid>
      )}

      <Modal opened={editing !== null} onClose={close} title={editing === 'new' ? 'Add a game' : 'Edit game'}>
        {editing !== null && (
          <PlaythroughForm playthrough={editing === 'new' ? undefined : editing} onDone={close} />
        )}
      </Modal>
    </Container>
  );
}
