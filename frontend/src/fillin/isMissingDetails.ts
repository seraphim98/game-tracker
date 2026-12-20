import type { Playthrough } from '../api/Playthrough';

/** A game that IGDB lists no platforms for can't be missing one. */
export function isMissingDetails({ game, platform, hours }: Playthrough): boolean {
  return hours === null || (platform === null && game.platforms.length > 0);
}
