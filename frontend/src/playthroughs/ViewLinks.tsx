import { Link } from 'react-router';

import type { Count } from '../stats/Count';
import { viewTitle } from './libraryViews';
import classes from './ViewLinks.module.css';

interface ViewLinksProps {
  views: Count[];
  onFollow: () => void;
}

export function ViewLinks({ views, onFollow }: ViewLinksProps) {
  return (
    <nav aria-label="Other years">
      <h2>Other years</h2>
      {views.map(({ label, count }) => (
        <Link key={label} to={{ pathname: '/', search: `?show=${label}` }} className={classes.link} onClick={onFollow}>
          <span>{viewTitle(label)}</span> <span>{count}</span>
        </Link>
      ))}
    </nav>
  );
}
