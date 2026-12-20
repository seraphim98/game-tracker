export interface Game {
  id: string;
  igdbId: number | null;
  name: string;
  series: string | null;
  publisher: string | null;
  releaseYear: number | null;
  coverUrl: string | null;
  genres: string[];
  platforms: string[];
}
