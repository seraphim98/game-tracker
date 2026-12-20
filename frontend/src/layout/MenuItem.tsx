import { NavLink, Tooltip } from '@mantine/core';
import type { ComponentType } from 'react';

const narrowStyles = {
  root: { justifyContent: 'center' },
  section: { margin: 0 },
  body: { display: 'none' },
};

interface MenuItemProps {
  label: string;
  Icon: ComponentType<{ size: number }>;
  /** Shows only the icon, with the label as a tooltip. */
  narrow: boolean;
  active?: boolean;
  onClick: () => void;
}

export function MenuItem({ label, Icon, narrow, active, onClick }: MenuItemProps) {
  return (
    <Tooltip label={label} position="right" disabled={!narrow}>
      <NavLink
        component="button"
        aria-label={label}
        label={narrow ? undefined : label}
        leftSection={<Icon size={18} />}
        active={active}
        onClick={onClick}
        styles={narrow ? narrowStyles : undefined}
      />
    </Tooltip>
  );
}
