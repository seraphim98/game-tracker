import { NavLink, Tooltip } from '@mantine/core';
import type { ComponentType } from 'react';
import { Link, useLocation } from 'react-router';

import { narrowStyles } from './MenuItem';

interface MenuLinkProps {
  label: string;
  Icon: ComponentType<{ size: number }>;
  /** Shows only the icon, with the label as a tooltip. */
  narrow: boolean;
  to: string;
  onClick: () => void;
}

export function MenuLink({ label, Icon, narrow, to, onClick }: MenuLinkProps) {
  const { pathname } = useLocation();
  const active = pathname === to;

  return (
    <Tooltip label={label} position="right" disabled={!narrow}>
      <NavLink
        component={Link}
        to={to}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        label={narrow ? undefined : label}
        leftSection={<Icon size={18} />}
        active={active}
        onClick={onClick}
        styles={narrow ? narrowStyles : undefined}
      />
    </Tooltip>
  );
}
