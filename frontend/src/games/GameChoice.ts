import type { ApiClient } from '../api/ApiClient';
import type { CatalogueGame } from '../api/CatalogueGame';
import type { Game } from '../api/Game';

/** A picked game: either already in the shared list, or on IGDB and added to the list when saved. */
export type GameChoice = { source: 'shared'; game: Game } | { source: 'igdb'; game: CatalogueGame };

export async function gameIdFor(choice: GameChoice, api: ApiClient): Promise<string> {
  if (choice.source === 'shared') {
    return choice.game.id;
  }

  const added = await api.addFromCatalogue(choice.game.igdbId);
  return added.id;
}
