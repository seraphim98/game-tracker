import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';
import { totalsByLabel } from './totalsByLabel';

const mostSlices = 4;

/** Past four labels, shows the top three and counts the games that have any of the others. */
export function largestSlices(playthroughs: Playthrough[], labelsOf: (playthrough: Playthrough) => string[]): Count[] {
  const totals = totalsByLabel(playthroughs, labelsOf, () => 1);

  if (totals.length <= mostSlices) {
    return totals;
  }

  const top = totals.slice(0, mostSlices - 1);
  const topLabels = new Set(top.map(({ label }) => label));
  const others = playthroughs.filter((playthrough) => labelsOf(playthrough).some((label) => !topLabels.has(label)));

  return [...top, { label: 'Everything else', count: others.length }];
}
