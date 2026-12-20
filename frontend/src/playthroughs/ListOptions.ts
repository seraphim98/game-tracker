import type { PlaythroughStatus } from './playthroughStatus';

export type SortOrder = 'newest' | 'oldest' | 'name';
export type Grouping = 'year' | 'series' | 'none';

export interface ListOptions {
  search: string;
  status: PlaythroughStatus | null;
  year: string | null;
  sort: SortOrder;
  groupBy: Grouping;
}

export const noFilters = { search: '', status: null, year: null };

export const defaultListOptions: ListOptions = { ...noFilters, sort: 'newest', groupBy: 'year' };
