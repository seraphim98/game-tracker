import type { PlaythroughGroup } from '../playthroughs/PlaythroughGroup';
import { summary } from '../playthroughs/summary';
import classes from './SeriesBars.module.css';

export function SeriesBars({ series }: { series: PlaythroughGroup[] }) {
  const most = series[0]?.playthroughs.length ?? 0;

  return (
    <section aria-label="Most played series">
      <h2 className={classes.title}>Your most played series</h2>
      {series.length === 0 && (
        <p className={classes.quiet}>No games here from a series you've played two or more of.</p>
      )}
      <ul className={classes.list}>
        {series.map(({ title, playthroughs }) => (
          <li key={title} className={classes.series}>
            <span className={classes.name}>{title}</span>{' '}
            <span className={classes.track}>
              <span className={classes.bar} style={{ width: `${(playthroughs.length / most) * 100}%` }} />
            </span>
            <span className={classes.quiet}>{summary(playthroughs, null)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
