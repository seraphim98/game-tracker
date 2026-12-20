import { PieChart } from '@mantine/charts';

import { countOf } from '../text/countOf';
import { colours } from '../theme';
import type { Count } from './Count';
import classes from './PieFigure.module.css';

const sliceColours = [colours.green, colours.honey, colours.cinnamon, colours.linen];

interface PieFigureProps {
  title: string;
  slices: Count[];
  note?: string;
  emptyMessage: string;
}

export function PieFigure({ title, slices, note, emptyMessage }: PieFigureProps) {
  const cells = slices.map(({ label, count }, index) => ({ name: label, value: count, color: sliceColours[index]! }));
  const isEmpty = cells.every(({ value }) => value === 0);

  return (
    <figure className={classes.figure} aria-label={title}>
      <h2 className={classes.title}>{title}</h2>
      {isEmpty ? (
        <p className={classes.note}>{emptyMessage}</p>
      ) : (
        <>
          <div role="img" aria-label={`${title}, values listed below`} className={classes.pie}>
            <PieChart
              data={cells.filter(({ value }) => value > 0)}
              size={236}
              startAngle={90}
              endAngle={-270}
              strokeColor={colours.ink}
              strokeWidth={2}
              withTooltip
              tooltipDataSource="segment"
              valueFormatter={(value) => countOf(value, 'game')}
              pieProps={{ isAnimationActive: false, rootTabIndex: -1 }}
            />
          </div>
          <figcaption>
            <ul className={classes.list}>
              {cells.map(({ name, value, color }) => (
                <li key={name} className={classes.slice}>
                  <span className={classes.colour} style={{ background: color }} />
                  <span className={classes.name}>{name}</span> <span>{countOf(value, 'game')}</span>
                </li>
              ))}
            </ul>
            {note && <p className={classes.note}>{note}</p>}
          </figcaption>
        </>
      )}
    </figure>
  );
}
