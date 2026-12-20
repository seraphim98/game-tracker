import { Alert, Button, Group, Loader, Modal, Stack, Text, Title } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { useApi } from '../api/ApiContext';
import { PlaythroughDetails } from './PlaythroughDetails';
import { PlaythroughForm } from './PlaythroughForm';
import { PlaythroughList } from './PlaythroughList';

export function PlaythroughsPage() {
  const api = useApi();
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const { data, error, isPending } = useQuery({
    queryKey: ['playthroughs'],
    queryFn: () => api.listPlaythroughs(),
  });

  const opened = data?.find(({ id }) => id === openId);

  const open = (id: string) => {
    setEditing(false);
    setOpenId(id);
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Title order={1} size="h2">
          My games
        </Title>
        <Button leftSection={<IconPlus size={18} />} onClick={() => setAdding(true)}>
          Add game
        </Button>
      </Group>

      {isPending && <Loader aria-label="Loading games" />}
      {error && (
        <Alert color="red" title="Your games couldn't be loaded">
          {error.message}
        </Alert>
      )}
      {data?.length === 0 && <Text>No games yet. Add the first one you remember playing.</Text>}
      {data && data.length > 0 && <PlaythroughList playthroughs={data} onOpen={({ id }) => open(id)} />}

      <Modal opened={adding} onClose={() => setAdding(false)} title="Add a game">
        <PlaythroughForm onDone={() => setAdding(false)} />
      </Modal>
      <Modal
        opened={opened !== undefined}
        onClose={() => setOpenId(null)}
        title={editing ? 'Edit game' : 'Game details'}
        size="lg"
      >
        {opened && editing && <PlaythroughForm playthrough={opened} onDone={() => setEditing(false)} />}
        {opened && !editing && <PlaythroughDetails playthrough={opened} onEdit={() => setEditing(true)} />}
      </Modal>
    </Stack>
  );
}
