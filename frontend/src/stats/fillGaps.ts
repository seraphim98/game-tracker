import type { Count } from './Count';

/** Puts numbered labels in order, adding a zero for each one missing in between. */
export function fillGaps(counts: Count[], step: number): Count[] {
  const byNumber = new Map(counts.map(({ label, count }) => [Number(label), count]));
  const numbers = [...byNumber.keys()];
  const first = Math.min(...numbers);
  const length = counts.length === 0 ? 0 : (Math.max(...numbers) - first) / step + 1;

  return Array.from({ length }, (_, index) => {
    const number = first + index * step;
    return { label: String(number), count: byNumber.get(number) ?? 0 };
  });
}
