import { WithPlaythroughs } from '../playthroughs/WithPlaythroughs';
import { Stats } from './Stats';

export function StatsPage() {
  return (
    <WithPlaythroughs emptyMessage="Add some games to see your stats.">
      {(playthroughs) => <Stats playthroughs={playthroughs} />}
    </WithPlaythroughs>
  );
}
