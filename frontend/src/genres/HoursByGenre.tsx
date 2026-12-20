import type { Count } from '../stats/Count';
import { GenreBar } from './GenreBar';
import classes from './HoursByGenre.module.css';

export function HoursByGenre({ totals }: { totals: Count[] }) {
  return (
    <section>
      <h2>Hours by genre</h2>
      {totals.length === 0 && <p className={classes.empty}>Add hours to your games to see this.</p>}
      <ul className={classes.list} aria-label="Hours by genre">
        {totals.map((total) => (
          <li key={total.label} className={classes.genre}>
            <GenreBar total={total} largest={totals[0]!.count} />
          </li>
        ))}
      </ul>
    </section>
  );
}
