import { Avatar, Group, NavLink, Stack, Text } from '@mantine/core';
import { IconLogout, IconUserCog } from '@tabler/icons-react';
import { useAuth } from 'react-oidc-context';

import { identityServer } from '../config';

export function ProfileMenu() {
  const auth = useAuth();
  const username = auth.user?.profile.preferred_username ?? '';
  const name = auth.user?.profile.name ?? username;

  return (
    <Stack gap="xs">
      <Group wrap="nowrap" gap="sm">
        <Avatar name={name} color="initials" aria-hidden />
        <Text fw={600} truncate>
          {name}
        </Text>
      </Group>
      <div>
        <NavLink
          label="Account settings"
          leftSection={<IconUserCog size={18} />}
          href={identityServer.accountPage}
          target="_blank"
          rel="noreferrer"
        />
        <NavLink
          component="button"
          label="Log out"
          leftSection={<IconLogout size={18} />}
          onClick={() => void auth.signoutRedirect()}
        />
      </div>
    </Stack>
  );
}
