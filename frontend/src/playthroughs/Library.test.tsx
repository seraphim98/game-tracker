import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { expect, it, vi } from 'vitest';

import type { Playthrough } from '../api/Playthrough';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { playthroughOf } from '../testing/samples';
import { Library } from './Library';

const loggedIn = { user: { profile: { name: 'Sam Example' } } } as AuthContextProps;

function entry(name: string, changes: Partial<Playthrough>, genres: string[], series: string | null = null): Playthrough {
  const playthrough = playthroughOf(name, changes, series);
  return { ...playthrough, game: { ...playthrough.game, genres } };
}

const portal2 = entry(
  'Portal 2',
  { startedOn: '2026-04-19', platform: 'PC (Microsoft Windows)', hours: 9 },
  ['Puzzle', 'Shooter'],
  'Portal',
);
const halo = entry('Halo', { playedYear: 2026, hours: 11 }, ['Shooter']);
const celeste = entry('Celeste', { playedYear: 2026 }, ['Platform']);
const portal = entry('Portal', { playedYear: 2019 }, ['Puzzle'], 'Portal');

function renderLibrary() {
  const onOpen = vi.fn();
  const onAdd = vi.fn();
  renderWithApi(
    <AuthContext value={loggedIn}>
      <Library playthroughs={[portal, celeste, halo, portal2]} onOpen={onOpen} onAdd={onAdd} />
    </AuthContext>,
    fakeApi(),
  );
  return { onOpen, onAdd };
}

const main = () => within(screen.getByRole('main'));
const names = () => main().queryAllByRole('heading', { level: 3 }).map((title) => title.textContent);
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const summary = () => screen.getByRole('status').textContent;
const genre = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name} \\d`) });

it('opens on the latest year, with what is being played first', () => {
  renderLibrary();

  expect(heading()).toBe('2026');
  expect(summary()).toBe('3 games, 20 hours');
  expect(names()).toEqual(['Portal 2', 'Celeste', 'Halo']);
  expect(main().getByText('PC, 9 hours')).toBeInTheDocument();
  expect(main().getAllByText('Playing now')).toHaveLength(1);
  expect(main().getByRole('img', { name: 'Halo cover' })).toBeInTheDocument();
});

it('filters by genre together with the search, without changing the counts', async () => {
  renderLibrary();
  await userEvent.click(genre('Shooter'));
  expect(genre('Shooter')).toHaveAttribute('aria-pressed', 'true');
  expect(summary()).toBe('Shooter: 2 games, 20 hours');
  expect(genre('Platform')).toHaveTextContent('1');

  await userEvent.type(screen.getByLabelText('Search your games'), 'halo');
  expect(names()).toEqual(['Halo']);

  await userEvent.click(genre('Platform'));
  expect(screen.getByText('No games match. Clear the search or choose another genre.')).toBeInTheDocument();

  await userEvent.click(genre('Platform'));
  expect(genre('Platform')).toHaveAttribute('aria-pressed', 'false');
  expect(names()).toEqual(['Halo']);
});

it('filters by status, and sorts', async () => {
  renderLibrary();
  await userEvent.selectOptions(screen.getByLabelText('Sort'), 'Longest first');
  expect(names()).toEqual(['Halo', 'Portal 2', 'Celeste']);

  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Finished');
  expect(names()).toEqual(['Halo', 'Celeste']);
});

it('moves to another year, dropping a genre that year does not have', async () => {
  renderLibrary();
  await userEvent.click(genre('Shooter'));
  await userEvent.click(screen.getByRole('link', { name: '2019 1' }));

  expect(heading()).toBe('2019');
  expect(summary()).toBe('1 game');
  expect(names()).toEqual(['Portal']);
  expect(screen.queryByRole('link', { name: '2019 1' })).not.toBeInTheDocument();
});

it('groups every year by series', async () => {
  renderLibrary();
  await userEvent.click(screen.getByRole('link', { name: 'By series 4' }));

  const series = main().getByRole('region', { name: 'Portal' });
  expect(within(series).getAllByRole('heading', { level: 3 })).toHaveLength(2);
  expect(within(series).getByText('Played in 2019')).toBeInTheDocument();
  expect(main().getByRole('region', { name: 'Other games' })).toBeInTheDocument();
});

it('opens a game, and adds one', async () => {
  const { onOpen, onAdd } = renderLibrary();

  await userEvent.click(main().getByRole('button', { name: 'Portal 2' }));
  expect(onOpen).toHaveBeenCalledWith(portal2);

  await userEvent.click(main().getByRole('button', { name: 'Add game' }));
  expect(onAdd).toHaveBeenCalledOnce();
});

it('has a button that shows the filters on a phone', async () => {
  renderLibrary();
  const toggle = screen.getByRole('button', { name: 'Filters and years' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
});
