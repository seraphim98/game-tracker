import { AppShell, Burger, Group, NavLink } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconLayoutGrid } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { Brand } from './Brand';
import { ProfileMenu } from './ProfileMenu';

export function AppLayout({ children }: { children: ReactNode }) {
  const [menuOpen, menu] = useDisclosure(false);

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !menuOpen } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md">
          <Burger opened={menuOpen} onClick={menu.toggle} hiddenFrom="sm" size="sm" aria-label="Menu" />
          <Brand />
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="md">
        <AppShell.Section grow>
          <NavLink
            component="button"
            active
            label="My games"
            leftSection={<IconLayoutGrid size={18} />}
            onClick={menu.close}
          />
        </AppShell.Section>
        <AppShell.Section pt="md" style={{ borderTop: '1px solid var(--app-shell-border-color)' }}>
          <ProfileMenu />
        </AppShell.Section>
      </AppShell.Navbar>
      <AppShell.Main bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8))">{children}</AppShell.Main>
    </AppShell>
  );
}
