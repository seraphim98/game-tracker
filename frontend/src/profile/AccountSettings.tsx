import { Button, Divider, Group, Stack, Text } from '@mantine/core';
import { useAuth } from 'react-oidc-context';

import { identityServer } from '../config';

/** Changes are made on the identity server's own screens, so this app never handles a password. */
export function AccountSettings() {
  const auth = useAuth();
  const person = auth.user?.profile;
  const openScreen = (screen: Record<string, string>) => void auth.signinRedirect({ extraQueryParams: screen });

  return (
    <Stack>
      <Group justify="space-between" wrap="nowrap">
        <div style={{ minWidth: 0 }}>
          <Text fw={600}>{person?.name ?? person?.preferred_username}</Text>
          <Text size="sm" c="dimmed" truncate>
            {person?.email}
          </Text>
        </div>
        <Button variant="default" flex="none" onClick={() => openScreen(identityServer.accountScreens.profile)}>
          Edit details
        </Button>
      </Group>
      <Divider />
      <Group justify="space-between" wrap="nowrap">
        <Text fw={600}>Password</Text>
        <Button variant="default" flex="none" onClick={() => openScreen(identityServer.accountScreens.password)}>
          Change password
        </Button>
      </Group>
    </Stack>
  );
}
