import type { Count } from '../stats/Count';
import classes from './GenreBar.module.css';

interface GenreBarProps {
  total: Count;
  largest: number;
  isFaded?: boolean;
}

export function GenreBar({ total, largest, isFaded = false }: GenreBarProps) {
  return (
    <>
      <span className={classes.text}>
        <span>{total.label}</span> <span>{total.count.toLocaleString()}</span>
      </span>
      <span
        className={classes.bar}
        data-faded={isFaded || undefined}
        style={{ width: `${(total.count / largest) * 100}%` }}
      />
    </>
  );
}
