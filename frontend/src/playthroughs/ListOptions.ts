import type { PlaythroughStatus } from './playthroughStatus';

export type SortOrder = 'newest' | 'oldest' | 'name';

export interface ListOptions {
  search: string;
  status: PlaythroughStatus | null;
  year: string | null;
  sort: SortOrder;
  groupBySeries: boolean;
}

export const defaultListOptions: ListOptions = {
  search: '',
  status: null,
  year: null,
  sort: 'newest',
  groupBySeries: false,
};
