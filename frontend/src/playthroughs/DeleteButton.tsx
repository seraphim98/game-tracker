import { Button, Group, Text } from '@mantine/core';
import { useState } from 'react';

interface DeleteButtonProps {
  loading: boolean;
  onDelete: () => void;
}

export function DeleteButton({ loading, onDelete }: DeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button variant="subtle" color="red" onClick={() => setConfirming(true)}>
        Delete
      </Button>
    );
  }

  return (
    <Group gap="xs">
      <Text size="sm">Delete this entry?</Text>
      <Button color="red" loading={loading} onClick={onDelete}>
        Yes, delete
      </Button>
      <Button variant="default" onClick={() => setConfirming(false)}>
        Keep
      </Button>
    </Group>
  );
}
