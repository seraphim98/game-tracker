import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';

/** Adds up a value for each label, largest first. A playthrough counts in full under each of its labels. */
export function totalsByLabel(
  playthroughs: Playthrough[],
  labelsOf: (playthrough: Playthrough) => string[],
  valueOf: (playthrough: Playthrough) => number,
): Count[] {
  const totals = new Map<string, number>();

  for (const playthrough of playthroughs) {
    for (const label of labelsOf(playthrough)) {
      totals.set(label, (totals.get(label) ?? 0) + valueOf(playthrough));
    }
  }

  return [...totals]
    .filter(([, total]) => total > 0)
    .map(([label, count]) => ({ label, count }))
    .sort((first, second) => second.count - first.count || first.label.localeCompare(second.label));
}
