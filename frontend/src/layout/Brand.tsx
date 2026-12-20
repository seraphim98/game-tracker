import { Group, Text, ThemeIcon } from '@mantine/core';
import { IconDeviceGamepad2 } from '@tabler/icons-react';

const readableGradient = {
  from: 'light-dark(var(--mantine-color-violet-7), var(--mantine-color-violet-3))',
  to: 'light-dark(var(--mantine-color-grape-7), var(--mantine-color-grape-3))',
  deg: 90,
};

export function Brand() {
  return (
    <Group gap="xs" wrap="nowrap">
      <ThemeIcon variant="gradient" size="lg" aria-hidden>
        <IconDeviceGamepad2 size={22} />
      </ThemeIcon>
      <Text variant="gradient" gradient={readableGradient} fw={800} size="xl">
        Game Tracker
      </Text>
    </Group>
  );
}
