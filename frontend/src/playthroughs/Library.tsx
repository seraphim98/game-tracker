import { Button } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import type { Playthrough } from '../api/Playthrough';
import { gamesByGenre } from '../genres/genreTotals';
import { PageLayout } from '../layout/PageLayout';
import { filterPlaythroughs } from './filterPlaythroughs';
import { GameGrid } from './GameGrid';
import { groupBySeries } from './groupBySeries';
import classes from './Library.module.css';
import { defaultLibraryOptions } from './LibraryOptions';
import { LibrarySidebar } from './LibrarySidebar';
import { availableViews, bySeries, playthroughsIn, viewTitle } from './libraryViews';
import { sortPlaythroughs } from './sortPlaythroughs';
import { summary } from './summary';

interface LibraryProps {
  playthroughs: Playthrough[];
  onOpen: (playthrough: Playthrough) => void;
  onAdd: () => void;
}

export function Library({ playthroughs, onOpen, onAdd }: LibraryProps) {
  const [address] = useSearchParams();
  const [options, setOptions] = useState(defaultLibraryOptions);
  const main = useRef<HTMLElement>(null);

  const views = availableViews(playthroughs);
  const { label: view } = views.find(({ label }) => label === address.get('show')) ?? views[0]!;
  const inView = playthroughsIn(view, playthroughs);

  const genres = gamesByGenre(inView);
  const genre = genres.some(({ label }) => label === options.genre) ? options.genre : null;
  const visible = sortPlaythroughs(filterPlaythroughs(inView, { ...options, genre }), options.sort);

  const shownView = useRef(view);
  useEffect(() => {
    if (shownView.current !== view) {
      shownView.current = view;
      main.current?.scrollIntoView();
    }
  }, [view]);

  return (
    <PageLayout
      mainRef={main}
      sidebar={
        <LibrarySidebar
          playthroughs={playthroughs}
          options={{ ...options, genre }}
          genres={genres}
          view={view}
          views={views}
          onChange={setOptions}
        />
      }
    >
      <header className={classes.header}>
        <div>
          <h1 className={classes.title}>{viewTitle(view)}</h1>
          <p className={classes.summary} role="status">
            {summary(visible, genre)}
          </p>
        </div>
        <Button size="md" h={44} onClick={onAdd}>
          Add game
        </Button>
      </header>
      {visible.length === 0 && (
        <p className={classes.empty}>No games match. Clear the search or choose another genre.</p>
      )}
      {view === bySeries ? (
        groupBySeries(visible, playthroughs).map((group) => (
          <section key={group.title} className={classes.series} aria-label={group.title}>
            <h2>{group.title}</h2>
            <GameGrid playthroughs={group.playthroughs} headingYear={view} onOpen={onOpen} />
          </section>
        ))
      ) : (
        <GameGrid playthroughs={visible} headingYear={view} onOpen={onOpen} />
      )}
    </PageLayout>
  );
}
