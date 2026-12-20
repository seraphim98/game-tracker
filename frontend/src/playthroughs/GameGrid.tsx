import type { Playthrough } from '../api/Playthrough';
import { GameEntry } from './GameEntry';
import classes from './GameGrid.module.css';

interface GameGridProps {
  playthroughs: Playthrough[];
  headingYear: string;
  onOpen: (playthrough: Playthrough) => void;
}

export function GameGrid({ playthroughs, headingYear, onOpen }: GameGridProps) {
  return (
    <div className={classes.grid}>
      {playthroughs.map((playthrough) => (
        <GameEntry
          key={playthrough.id}
          playthrough={playthrough}
          headingYear={headingYear}
          onOpen={() => onOpen(playthrough)}
        />
      ))}
    </div>
  );
}
