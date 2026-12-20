import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { fakeApi } from '../testing/fakeApi';
import { mockScreen } from '../testing/mockScreen';
import { renderWithApi } from '../testing/renderWithApi';
import { playthroughOf } from '../testing/samples';
import { PlaythroughList } from './PlaythroughList';

const portal = playthroughOf('Portal', { playedYear: 2007 }, 'Portal');
const portal2 = playthroughOf('Portal 2', { startedOn: '2011-04-19' }, 'Portal');
const tetris = playthroughOf('Tetris', { playedYear: 1990 });

function renderList(size: 'phone' | 'desktop' = 'desktop') {
  mockScreen(size);
  const onOpen = vi.fn();
  renderWithApi(<PlaythroughList playthroughs={[portal, portal2, tetris]} onOpen={onOpen} />, fakeApi());
  return onOpen;
}

const cards = () => screen.queryAllByRole('button', { name: /Portal|Tetris/ }).map((card) => card.textContent);

async function choose(label: string, option: string) {
  await userEvent.click(screen.getByRole('combobox', { name: label }));
  await userEvent.click(await screen.findByRole('option', { name: option }));
}

it('searches, and can clear a search that finds nothing', async () => {
  renderList();
  await userEvent.type(screen.getByLabelText('Search my games'), 'tet');
  expect(cards()).toHaveLength(1);
  expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 3');

  await userEvent.type(screen.getByLabelText('Search my games'), 'zzz');
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(cards()).toHaveLength(3);
});

it('filters by status and year, offering only years in the list', async () => {
  renderList();
  await choose('Status', 'Completed');
  expect(cards()).toHaveLength(2);

  await userEvent.click(screen.getByRole('combobox', { name: 'Year' }));
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['2011', '2007', '1990']);
  await userEvent.click(screen.getByRole('option', { name: '1990' }));
  expect(cards()).toEqual([expect.stringContaining('Tetris')]);
});

it('sorts', async () => {
  renderList();
  expect(cards()[0]).toContain('Portal 2');

  await choose('Sort', 'Oldest first');
  expect(cards()[0]).toContain('Tetris');
});

it('groups by year until told not to', async () => {
  renderList();
  expect(screen.getAllByRole('region').map((group) => group.getAttribute('aria-label'))).toEqual(['2011', '2007', '1990']);

  await choose('Group', 'No groups');
  expect(screen.queryByRole('region')).not.toBeInTheDocument();
  expect(cards()).toHaveLength(3);
});

it('keeps the order and groups when clearing filters', async () => {
  renderList();
  await choose('Sort', 'Oldest first');
  await userEvent.type(screen.getByLabelText('Search my games'), 'zzz');
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(cards()[0]).toContain('Tetris');
});

it('keeps filters behind a button on a phone, and shows how many are in use', async () => {
  renderList('phone');
  expect(screen.queryByRole('combobox', { name: 'Year' })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
  await choose('Year', '1990');
  await userEvent.click(screen.getByRole('button', { name: 'Filter (1)' }));
  expect(screen.queryByRole('combobox', { name: 'Year' })).not.toBeInTheDocument();
  expect(cards()).toHaveLength(1);
});

it('only marks cards for games still being played', () => {
  renderList();
  const marked = cards().filter((card) => card?.includes('Playing'));

  expect(marked).toEqual([expect.stringContaining('Portal 2')]);
  expect(cards().filter((card) => card?.includes('Completed'))).toEqual([]);
});

it('groups by series, and opens a card from a group', async () => {
  const onOpen = renderList();
  await choose('Group', 'Group by series');

  const group = screen.getByRole('region', { name: 'Portal' });
  expect(within(group).getAllByRole('button')).toHaveLength(2);
  await userEvent.click(within(group).getByRole('button', { name: /Portal 2/ }));
  expect(onOpen).toHaveBeenCalledWith(portal2);
});
