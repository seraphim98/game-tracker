import type { Playthrough } from '../api/Playthrough';

export interface PlaythroughGroup {
  title: string;
  playthroughs: Playthrough[];
}
