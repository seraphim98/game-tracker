import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';

const lengths = [
  { label: 'Under 10 hours', under: 10 },
  { label: '10 to 29 hours', under: 30 },
  { label: '30 to 49 hours', under: 50 },
  { label: '50 or more', under: Infinity },
];

/** Leaves out games with no hours. */
export function lengthSlices(playthroughs: Playthrough[]): Count[] {
  const counts = lengths.map(({ label }) => ({ label, count: 0 }));

  for (const { hours } of playthroughs) {
    if (hours !== null) {
      counts[lengths.findIndex(({ under }) => hours < under)]!.count++;
    }
  }

  return counts;
}
