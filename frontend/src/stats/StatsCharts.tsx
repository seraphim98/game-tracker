import { SimpleGrid, Stack } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { ageWhenPlayed } from './ageWhenPlayed';
import { BarList } from './BarList';
import { ChartCard } from './ChartCard';
import { countDifferentGames } from './countDifferentGames';
import { gamesByReleaseDecade } from './gamesByReleaseDecade';
import { HeadlineNumbers } from './HeadlineNumbers';
import { headlines } from './headlines';
import { playthroughsByYear } from './playthroughsByYear';
import { YearChart } from './YearChart';
import { yearPlayed } from './yearPlayed';

const longestList = 10;

export function StatsCharts({ playthroughs }: { playthroughs: Playthrough[] }) {
  const undated = playthroughs.filter((playthrough) => yearPlayed(playthrough) === null).length;
  const series = countDifferentGames(playthroughs, ({ series }) => (series ? [series] : []));
  const publishers = countDifferentGames(playthroughs, ({ publisher }) => (publisher ? [publisher] : []));
  const genres = countDifferentGames(playthroughs, (game) => game.genres);

  return (
    <Stack gap="md">
      <HeadlineNumbers {...headlines(playthroughs)} />
      <ChartCard
        title="Games by year"
        description={`Includes replays.${undated > 0 ? ` Leaves out ${undated} with no date.` : ''}`}
      >
        <YearChart years={playthroughsByYear(playthroughs)} />
      </ChartCard>
      <SimpleGrid cols={{ base: 1, md: 2 }}>
        <ChartCard title="Top series" description="Series you've played at least two games from.">
          <BarList
            counts={series.filter(({ count }) => count > 1).slice(0, longestList)}
            emptyMessage="No series with two games yet."
          />
        </ChartCard>
        <ChartCard title="Top genres" description="A game counts towards each of its genres.">
          <BarList counts={genres.slice(0, longestList)} emptyMessage="No genres known yet." />
        </ChartCard>
        <ChartCard title="Top publishers" description="Different games from each one.">
          <BarList counts={publishers.slice(0, longestList)} emptyMessage="No publishers known yet." />
        </ChartCard>
        <ChartCard title="Release decade" description="When your games first came out.">
          <BarList counts={gamesByReleaseDecade(playthroughs)} emptyMessage="No release years known yet." />
        </ChartCard>
        <ChartCard title="New or old when played" description="How long after release you played each game.">
          <BarList counts={ageWhenPlayed(playthroughs)} emptyMessage="Add a date or year to a game to see this." />
        </ChartCard>
      </SimpleGrid>
    </Stack>
  );
}
