import { Menu, Modal, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconLogout, IconMoodSmile, IconUserCog } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from 'react-oidc-context';

import { useApi } from '../api/ApiContext';
import { AccountSettings } from './AccountSettings';
import { PicturePicker } from './PicturePicker';
import classes from './ProfileMenu.module.css';
import { ProfilePicture } from './ProfilePicture';

export function ProfileMenu() {
  const auth = useAuth();
  const api = useApi();
  const [choosing, chooser] = useDisclosure(false);
  const [settingsOpen, settings] = useDisclosure(false);
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const picture = profile.data?.picture ?? null;
  const username = auth.user?.profile.preferred_username ?? '';
  const name = auth.user?.profile.name ?? username;

  return (
    <>
      <Menu position="bottom-end" width={220}>
        <Menu.Target>
          <UnstyledButton aria-label="Your menu" className={classes.button}>
            <ProfilePicture picture={picture} personName={name} />
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>{name}</Menu.Label>
          <Menu.Item leftSection={<IconMoodSmile size={16} />} onClick={chooser.open}>
            Change picture
          </Menu.Item>
          <Menu.Item leftSection={<IconUserCog size={16} />} onClick={settings.open}>
            Account settings
          </Menu.Item>
          <Menu.Divider />
          <Menu.Item leftSection={<IconLogout size={16} />} onClick={() => void auth.signoutRedirect()}>
            Log out
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <Modal opened={choosing} onClose={chooser.close} title="Choose a picture" size="sm">
        <PicturePicker current={picture} personName={name} onDone={chooser.close} />
      </Modal>
      <Modal opened={settingsOpen} onClose={settings.close} title="Account settings">
        <AccountSettings />
      </Modal>
    </>
  );
}
