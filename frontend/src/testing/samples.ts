import type { CatalogueGame } from '../api/CatalogueGame';
import type { Game } from '../api/Game';
import type { Playthrough } from '../api/Playthrough';

export const celeste: Game = {
  id: 'game-celeste',
  igdbId: 26226,
  name: 'Celeste',
  series: null,
  publisher: 'Maddy Makes Games',
  releaseYear: 2018,
  coverUrl: 'https://images.igdb.com/celeste.jpg',
  genres: ['Platform', 'Indie'],
  platforms: ['PC (Microsoft Windows)', 'Nintendo Switch'],
};

export const halo: CatalogueGame = {
  igdbId: 740,
  name: 'Halo: Combat Evolved',
  series: 'Halo',
  publisher: 'Microsoft Game Studios',
  releaseYear: 2001,
  coverUrl: '',
  genres: ['Shooter'],
  platforms: ['Xbox'],
};

/** A playthrough with no dates, of a game with this name. */
export function playthroughOf(name: string, changes: Partial<Playthrough> = {}, series: string | null = null): Playthrough {
  return {
    id: `playthrough-${name}`,
    game: { ...celeste, id: `game-${name}`, name, series },
    startedOn: null,
    completedOn: null,
    playedYear: null,
    platform: null,
    hours: null,
    ...changes,
  };
}

export const completedCeleste: Playthrough = {
  id: 'playthrough-1',
  game: celeste,
  startedOn: '2024-01-05',
  completedOn: '2024-02-10',
  playedYear: null,
  platform: null,
  hours: null,
};
