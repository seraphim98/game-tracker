export interface PlaythroughInput {
  gameId: string;
  startedOn: string | null;
  completedOn: string | null;
  playedYear: number | null;
  platform: string | null;
  hours: number | null;
}
