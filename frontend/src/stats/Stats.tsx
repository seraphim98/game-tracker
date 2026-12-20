import { useState } from 'react';

import type { Playthrough } from '../api/Playthrough';
import { FillInLink } from '../fillin/FillInLink';
import { shortPlatform } from '../games/shortPlatform';
import { hoursByGenre } from '../genres/genreTotals';
import { HoursByGenre } from '../genres/HoursByGenre';
import { InlineSelect } from '../layout/InlineSelect';
import { PageLayout } from '../layout/PageLayout';
import { allYears, gamesByYear, playthroughsIn } from '../playthroughs/libraryViews';
import { countOf } from '../text/countOf';
import { headline } from './headline';
import { largestSlices } from './largestSlices';
import { lengthSlices } from './lengthSlices';
import { LongestGames } from './LongestGames';
import { PieFigure } from './PieFigure';
import { SeriesBars } from './SeriesBars';
import classes from './Stats.module.css';
import { topSeries } from './topSeries';

export function Stats({ playthroughs }: { playthroughs: Playthrough[] }) {
  const years = gamesByYear(playthroughs).map(({ label }) => ({ value: label, label }));
  const choices = [...years, { value: allYears, label: 'All time' }];
  const [year, setYear] = useState(choices[0]!.value);
  const shown = playthroughsIn(year, playthroughs);
  const withoutHours = shown.filter(({ hours }) => hours === null).length;
  const withoutPlatform = shown.filter(({ platform }) => platform === null).length;

  return (
    <PageLayout
      sidebar={
        <>
          <InlineSelect label="Year" value={year} options={choices} onChange={setYear} />
          <HoursByGenre totals={hoursByGenre(shown)} />
          <FillInLink playthroughs={playthroughs} />
        </>
      }
    >
      <h1 className={classes.headline}>{headline(shown)}</h1>
      <div className={classes.pies}>
        <PieFigure
          title="Games by genre"
          slices={largestSlices(shown, ({ game }) => game.genres)}
          note="A game counts once for each of its genres."
          emptyMessage="No genres known yet."
        />
        <PieFigure
          title="Games by platform"
          slices={largestSlices(shown, ({ platform }) => (platform ? [shortPlatform(platform)] : []))}
          note={leftOut(withoutPlatform, 'platform')}
          emptyMessage="Add a platform to your games to see this."
        />
        <PieFigure
          title="Games by length"
          slices={lengthSlices(shown)}
          note={leftOut(withoutHours, 'hours')}
          emptyMessage="Add hours to your games to see this."
        />
      </div>
      <SeriesBars series={topSeries(shown, playthroughs)} />
      <LongestGames playthroughs={shown} />
    </PageLayout>
  );
}

function leftOut(count: number, missing: string): string | undefined {
  return count > 0 ? `Leaves out ${countOf(count, 'game')} with no ${missing}.` : undefined;
}
