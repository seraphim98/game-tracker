import { Group, Modal, Stack, Text, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconLogout, IconUserCog } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from 'react-oidc-context';

import { useApi } from '../api/ApiContext';
import { MenuItem } from '../layout/MenuItem';
import { AccountSettings } from './AccountSettings';
import { PicturePicker } from './PicturePicker';
import classes from './ProfileMenu.module.css';
import { ProfilePicture } from './ProfilePicture';

export function ProfileMenu({ narrow }: { narrow: boolean }) {
  const auth = useAuth();
  const api = useApi();
  const [choosing, chooser] = useDisclosure(false);
  const [settingsOpen, settings] = useDisclosure(false);
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const picture = profile.data?.picture ?? null;
  const username = auth.user?.profile.preferred_username ?? '';
  const name = auth.user?.profile.name ?? username;

  return (
    <Stack gap="xs">
      <UnstyledButton className={classes.profile} title="Change picture" aria-label={`${name}, change picture`} onClick={chooser.open}>
        <Group wrap="nowrap" gap="sm" justify={narrow ? 'center' : undefined}>
          <ProfilePicture picture={picture} personName={name} />
          {!narrow && (
            <Text fw={600} truncate>
              {name}
            </Text>
          )}
        </Group>
      </UnstyledButton>
      <div>
        <MenuItem label="Account settings" Icon={IconUserCog} narrow={narrow} onClick={settings.open} />
        <MenuItem label="Log out" Icon={IconLogout} narrow={narrow} onClick={() => void auth.signoutRedirect()} />
      </div>
      <Modal opened={choosing} onClose={chooser.close} title="Choose a picture" size="sm">
        <PicturePicker current={picture} personName={name} onDone={chooser.close} />
      </Modal>
      <Modal opened={settingsOpen} onClose={settings.close} title="Account settings">
        <AccountSettings />
      </Modal>
    </Stack>
  );
}
