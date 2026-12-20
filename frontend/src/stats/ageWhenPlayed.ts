import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';
import { yearPlayed } from './yearPlayed';

const ages = [
  { label: 'Year of release', upTo: 0 },
  { label: '1–2 years', upTo: 2 },
  { label: '3–5 years', upTo: 5 },
  { label: '6–10 years', upTo: 10 },
  { label: 'Over 10 years', upTo: Infinity },
];

/** How old games were when played. One played before its release, such as in early access, counts as new. */
export function ageWhenPlayed(playthroughs: Playthrough[]): Count[] {
  const counts = ages.map(({ label }) => ({ label, count: 0 }));

  for (const playthrough of playthroughs) {
    const played = yearPlayed(playthrough);
    const released = playthrough.game.releaseYear;

    if (played !== null && released !== null) {
      const group = counts[ages.findIndex(({ upTo }) => played - released <= upTo)];
      group!.count++;
    }
  }

  return counts;
}
