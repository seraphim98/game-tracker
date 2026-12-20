/** A game found on IGDB. Missing details are "" or 0. */
export interface CatalogueGame {
  igdbId: number;
  name: string;
  series: string;
  publisher: string;
  releaseYear: number;
  coverUrl: string;
  genres: string[];
  platforms: string[];
}
