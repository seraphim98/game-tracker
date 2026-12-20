import type { Playthrough } from '../api/Playthrough';
import { CoverArt } from '../games/CoverArt';
import { countOf } from '../text/countOf';
import classes from './LongestGames.module.css';

const mostShown = 5;

export function LongestGames({ playthroughs }: { playthroughs: Playthrough[] }) {
  const longest = playthroughs
    .filter(({ hours }) => hours !== null)
    .toSorted((first, second) => second.hours! - first.hours! || first.game.name.localeCompare(second.game.name))
    .slice(0, mostShown);

  return (
    <section aria-label="Longest games">
      <h2 className={classes.title}>{longest.length === mostShown ? 'Your five longest games' : 'Your longest games'}</h2>
      {longest.length === 0 && <p className={classes.name}>Add hours to your games to see this.</p>}
      <ul className={classes.games}>
        {longest.map(({ id, game, hours }) => (
          <li key={id} className={classes.game}>
            <CoverArt name={game.name} url={game.coverUrl} />
            <span className={classes.hours}>{countOf(hours!, 'hour')}</span>
            <span className={classes.name}>{game.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
