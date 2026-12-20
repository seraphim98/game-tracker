import type { Playthrough } from '../api/Playthrough';
import { formatDate, formatDayAndMonth } from './formatDate';

/** Leaves the year out when it is the one in the page's heading. It is null when there is nothing to add. */
export function whenFinished({ completedOn, playedYear }: Playthrough, headingYear: string): string | null {
  if (completedOn) {
    const isHeadingYear = completedOn.startsWith(headingYear);
    return `Finished ${isHeadingYear ? formatDayAndMonth(completedOn) : formatDate(completedOn)}`;
  }

  return playedYear && String(playedYear) !== headingYear ? `Played in ${playedYear}` : null;
}
