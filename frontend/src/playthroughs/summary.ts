import type { Playthrough } from '../api/Playthrough';
import { countOf } from '../text/countOf';

/** Such as "Shooter: 4 games, 41 hours". Hours are left out when none are known. */
export function summary(playthroughs: Playthrough[], genre: string | null): string {
  const hours = playthroughs.reduce((total, playthrough) => total + (playthrough.hours ?? 0), 0);
  const parts = [countOf(playthroughs.length, 'game'), ...(hours > 0 ? [countOf(hours, 'hour')] : [])];

  return `${genre ? `${genre}: ` : ''}${parts.join(', ')}`;
}
