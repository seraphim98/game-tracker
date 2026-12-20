import { Link } from 'react-router';

import type { Playthrough } from '../api/Playthrough';
import { countOf } from '../text/countOf';
import classes from './FillInLink.module.css';
import { isMissingDetails } from './isMissingDetails';

export function FillInLink({ playthroughs }: { playthroughs: Playthrough[] }) {
  const missing = playthroughs.filter(isMissingDetails).length;

  if (missing === 0) {
    return null;
  }

  return (
    <Link to="/fill-in" className={classes.link}>
      Fill in hours and platforms for {countOf(missing, 'game')}
    </Link>
  );
}
