import { Alert, Button, Group, Loader, Modal, Text } from '@mantine/core';
import { useState } from 'react';

import { PageLayout } from '../layout/PageLayout';
import { Library } from './Library';
import { PlaythroughDetails } from './PlaythroughDetails';
import { PlaythroughForm } from './PlaythroughForm';
import { usePlaythroughs } from './usePlaythroughs';

export function PlaythroughsPage() {
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const { data, error, isPending } = usePlaythroughs();

  const opened = data?.find(({ id }) => id === openId);

  const open = (id: string) => {
    setEditing(false);
    setOpenId(id);
  };

  return (
    <>
      {data && data.length > 0 ? (
        <Library playthroughs={data} onOpen={({ id }) => open(id)} onAdd={() => setAdding(true)} />
      ) : (
        <PageLayout sidebar={null}>
          {isPending && <Loader aria-label="Loading games" />}
          {error && (
            <Alert color="red" variant="white" title="Your games couldn't be loaded">
              {error.message}
            </Alert>
          )}
          {data && (
            <Group>
              <Text>No games yet. Add the first one you remember playing.</Text>
              <Button size="md" h={44} onClick={() => setAdding(true)}>
                Add game
              </Button>
            </Group>
          )}
        </PageLayout>
      )}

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
    </>
  );
}
