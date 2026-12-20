import { Alert, SimpleGrid, Stack, UnstyledButton } from '@mantine/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useApi } from '../api/ApiContext';
import classes from './PicturePicker.module.css';
import { pictures } from './pictures';
import { ProfilePicture } from './ProfilePicture';

interface PicturePickerProps {
  current: string | null;
  personName: string;
  onDone: () => void;
}

export function PicturePicker({ current, personName, onDone }: PicturePickerProps) {
  const api = useApi();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (picture: string | null) => api.updateProfile({ picture }),
    onSuccess: (saved) => {
      queryClient.setQueryData(['profile'], saved);
      onDone();
    },
  });

  const options = [
    { picture: null, label: 'My initials' },
    ...pictures.map(({ name }) => ({ picture: name, label: name })),
  ];

  return (
    <Stack>
      <SimpleGrid cols={4} spacing="xs">
        {options.map(({ picture, label }) => (
          <UnstyledButton
            key={label}
            className={classes.option}
            aria-label={label}
            aria-pressed={picture === current}
            disabled={save.isPending}
            onClick={() => save.mutate(picture)}
          >
            <ProfilePicture picture={picture} personName={personName} size="lg" />
          </UnstyledButton>
        ))}
      </SimpleGrid>
      {save.error && <Alert color="red">{save.error.message}</Alert>}
    </Stack>
  );
}
