import { useRef, useState } from 'react';

import type { Playthrough } from '../api/Playthrough';
import { InlineSelect } from '../layout/InlineSelect';
import { PageLayout } from '../layout/PageLayout';
import { sortPlaythroughs } from '../playthroughs/sortPlaythroughs';
import classes from './FillInList.module.css';
import { FillInRow } from './FillInRow';
import { isMissingDetails } from './isMissingDetails';

type Shown = 'missing' | 'all';

const idsMissingDetails = (playthroughs: Playthrough[]) =>
  new Set(playthroughs.filter(isMissingDetails).map(({ id }) => id));

export function FillInList({ playthroughs }: { playthroughs: Playthrough[] }) {
  const rows = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState<Shown>('missing');
  // Decided once, so a row doesn't vanish the moment it is filled in.
  const [missingIds, setMissingIds] = useState(() => idsMissingDetails(playthroughs));

  const listed = sortPlaythroughs(
    shown === 'all' ? playthroughs : playthroughs.filter(({ id }) => missingIds.has(id)),
    'newest',
  );
  const done = playthroughs.length - idsMissingDetails(playthroughs).size;

  const show = (choice: Shown) => {
    setShown(choice);
    setMissingIds(idsMissingDetails(playthroughs));
  };

  const focusHoursAfter = (index: number) => {
    const hoursInputs = rows.current?.querySelectorAll('input');
    const next = hoursInputs?.[index + 1];

    if (next) {
      next.focus();
    } else {
      hoursInputs?.[index]?.blur();
    }
  };

  return (
    <PageLayout
      sidebar={
        <>
          <InlineSelect
            label="Show"
            value={shown}
            options={[
              { value: 'missing', label: 'Missing details' },
              { value: 'all', label: 'Every game' },
            ]}
            onChange={show}
          />
          <p className={classes.help}>Changes save as you go. Press Enter to move to the next game's hours.</p>
        </>
      }
    >
      <h1 className={classes.title}>Hours and platforms</h1>
      <p className={classes.progress}>
        {done} of {playthroughs.length} games filled in
      </p>
      {listed.length === 0 && <p>Every game is filled in.</p>}
      <ul ref={rows} className={classes.rows}>
        {listed.map((playthrough, index) => (
          <FillInRow key={playthrough.id} playthrough={playthrough} onEnter={() => focusHoursAfter(index)} />
        ))}
      </ul>
    </PageLayout>
  );
}
