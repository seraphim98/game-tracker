import type { Game } from './Game';

/** Dates are YYYY-MM-DD. There is a year instead of dates when only the year is known. */
export interface Playthrough {
  id: string;
  game: Game;
  startedOn: string | null;
  completedOn: string | null;
  playedYear: number | null;
  platform: string | null;
  hours: number | null;
}
