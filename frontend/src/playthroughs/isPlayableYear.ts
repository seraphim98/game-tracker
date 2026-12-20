export const earliestYear = 1950;

export function isPlayableYear(text: string, thisYear: number): boolean {
  const year = Number(text);
  return Number.isInteger(year) && year >= earliestYear && year <= thisYear;
}
