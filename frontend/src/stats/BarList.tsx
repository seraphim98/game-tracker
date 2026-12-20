import { Text } from '@mantine/core';

import classes from './BarList.module.css';
import { chartColour } from './chartColour';
import type { Count } from './Count';

interface BarListProps {
  counts: Count[];
  emptyMessage: string;
}

export function BarList({ counts, emptyMessage }: BarListProps) {
  const highest = Math.max(...counts.map(({ count }) => count), 0);

  if (highest === 0) {
    return <Text size="sm">{emptyMessage}</Text>;
  }

  return (
    <ul className={classes.list}>
      {counts.map(({ label, count }) => (
        <li key={label} className={classes.row}>
          <span className={classes.label}>{label}</span>
          <span className={classes.bar} style={{ width: `${(count / highest) * 100}%`, background: chartColour }} />
          <span className={classes.count}>{count}</span>
        </li>
      ))}
    </ul>
  );
}
