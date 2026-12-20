import { ActionIcon, AppShell, Burger, Group } from '@mantine/core';
import { useDisclosure, useLocalStorage } from '@mantine/hooks';
import {
  IconChartLine,
  IconLayoutGrid,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { ProfileMenu } from '../profile/ProfileMenu';
import { Brand } from './Brand';
import { ColourSchemeMenu } from './ColourSchemeMenu';
import { MenuLink } from './MenuLink';
import { useIsWideScreen } from './useIsWideScreen';

export function AppLayout({ children }: { children: ReactNode }) {
  const [menuOpen, menu] = useDisclosure(false);
  const [collapsed, setCollapsed] = useLocalStorage({
    key: 'menu-collapsed',
    defaultValue: false,
    getInitialValueInEffect: false,
  });
  const isWide = useIsWideScreen();
  const narrow = collapsed && isWide;

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: narrow ? 72 : 240, breakpoint: 'sm', collapsed: { mobile: !menuOpen } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md">
          <Burger opened={menuOpen} onClick={menu.toggle} hiddenFrom="sm" size="sm" aria-label="Menu" />
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            visibleFrom="sm"
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <IconLayoutSidebarLeftExpand /> : <IconLayoutSidebarLeftCollapse />}
          </ActionIcon>
          <Brand />
          <Group ml="auto">
            <ColourSchemeMenu />
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p={narrow ? 'xs' : 'md'}>
        <AppShell.Section grow>
          <MenuLink label="My games" Icon={IconLayoutGrid} narrow={narrow} to="/" onClick={menu.close} />
          <MenuLink label="Stats" Icon={IconChartLine} narrow={narrow} to="/stats" onClick={menu.close} />
        </AppShell.Section>
        <AppShell.Section pt="md" style={{ borderTop: '1px solid var(--app-shell-border-color)' }}>
          <ProfileMenu narrow={narrow} />
        </AppShell.Section>
      </AppShell.Navbar>
      <AppShell.Main bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8))">{children}</AppShell.Main>
    </AppShell>
  );
}
