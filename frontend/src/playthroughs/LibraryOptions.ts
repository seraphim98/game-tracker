export type StatusFilter = 'any' | 'playing' | 'finished';
export type SortOrder = 'newest' | 'oldest' | 'longest' | 'name';

export interface LibraryOptions {
  search: string;
  genre: string | null;
  status: StatusFilter;
  sort: SortOrder;
}

export const defaultLibraryOptions: LibraryOptions = { search: '', genre: null, status: 'any', sort: 'newest' };
