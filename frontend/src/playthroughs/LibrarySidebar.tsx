import { Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';

import type { Playthrough } from '../api/Playthrough';
import { FillInLink } from '../fillin/FillInLink';
import { GenreFilter } from '../genres/GenreFilter';
import { InlineSelect } from '../layout/InlineSelect';
import type { Count } from '../stats/Count';
import type { LibraryOptions } from './LibraryOptions';
import classes from './LibrarySidebar.module.css';
import { ViewLinks } from './ViewLinks';

interface LibrarySidebarProps {
  playthroughs: Playthrough[];
  options: LibraryOptions;
  genres: Count[];
  view: string;
  views: Count[];
  onChange: (options: LibraryOptions) => void;
}

export function LibrarySidebar({ playthroughs, options, genres, view, views, onChange }: LibrarySidebarProps) {
  const [filtersOpen, filters] = useDisclosure(false);
  const change = (changes: Partial<LibraryOptions>) => onChange({ ...options, ...changes });

  return (
    <>
      <label className={classes.search}>
        <IconSearch size={18} aria-hidden />
        <input
          type="search"
          aria-label="Search your games"
          placeholder="Search your games"
          value={options.search}
          onChange={(event) => change({ search: event.currentTarget.value })}
        />
      </label>
      <Button
        className={classes.toggle}
        variant="default"
        aria-expanded={filtersOpen}
        aria-controls="library-filters"
        onClick={filters.toggle}
      >
        Filters and years
      </Button>
      <div id="library-filters" className={classes.filters} data-open={filtersOpen || undefined}>
        {genres.length > 0 && (
          <GenreFilter totals={genres} selected={options.genre} onSelect={(genre) => change({ genre })} />
        )}
        <div className={classes.choices}>
          <InlineSelect
            label="Status"
            value={options.status}
            options={[
              { value: 'any', label: 'Any' },
              { value: 'playing', label: 'Playing' },
              { value: 'finished', label: 'Finished' },
            ]}
            onChange={(status) => change({ status })}
          />
          <InlineSelect
            label="Sort"
            value={options.sort}
            options={[
              { value: 'newest', label: 'Newest first' },
              { value: 'oldest', label: 'Oldest first' },
              { value: 'longest', label: 'Longest first' },
              { value: 'name', label: 'A to Z' },
            ]}
            onChange={(sort) => change({ sort })}
          />
        </div>
        <ViewLinks views={views.filter(({ label }) => label !== view)} onFollow={filters.close} />
        <FillInLink playthroughs={playthroughs} />
      </div>
    </>
  );
}
