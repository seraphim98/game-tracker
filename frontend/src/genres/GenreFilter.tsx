import type { Count } from '../stats/Count';
import { GenreBar } from './GenreBar';
import classes from './GenreFilter.module.css';

interface GenreFilterProps {
  totals: Count[];
  selected: string | null;
  onSelect: (genre: string | null) => void;
}

export function GenreFilter({ totals, selected, onSelect }: GenreFilterProps) {
  const largest = totals[0]?.count ?? 0;

  return (
    <section>
      <h2>Filter by genre</h2>
      {totals.map((total) => {
        const isSelected = total.label === selected;

        return (
          <button
            key={total.label}
            type="button"
            className={classes.genre}
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected ? null : total.label)}
          >
            <GenreBar total={total} largest={largest} isFaded={selected !== null && !isSelected} />
          </button>
        );
      })}
    </section>
  );
}
