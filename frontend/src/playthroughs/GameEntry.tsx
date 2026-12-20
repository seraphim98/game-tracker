import type { Playthrough } from '../api/Playthrough';
import { CoverArt } from '../games/CoverArt';
import { shortPlatform } from '../games/shortPlatform';
import { countOf } from '../text/countOf';
import classes from './GameEntry.module.css';
import { playthroughStatus } from './playthroughStatus';
import { PlayingTag } from './PlayingTag';
import { whenFinished } from './whenFinished';

interface GameEntryProps {
  playthrough: Playthrough;
  headingYear: string;
  onOpen: () => void;
}

export function GameEntry({ playthrough, headingYear, onOpen }: GameEntryProps) {
  const { game, platform, hours } = playthrough;
  const facts = [platform && shortPlatform(platform), hours && countOf(hours, 'hour')].filter(Boolean).join(', ');
  const finished = whenFinished(playthrough, headingYear);

  return (
    <article className={classes.entry}>
      <CoverArt name={game.name} url={game.coverUrl} />
      <div className={classes.text}>
        <h3 className={classes.title}>
          <button type="button" className={classes.open} onClick={onOpen}>
            {game.name}
          </button>
        </h3>
        {facts && <span className={classes.fact}>{facts}</span>}
        {playthroughStatus(playthrough) === 'playing' && <PlayingTag />}
        {finished && <span className={classes.fact}>{finished}</span>}
      </div>
    </article>
  );
}
