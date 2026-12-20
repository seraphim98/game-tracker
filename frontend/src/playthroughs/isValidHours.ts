export const mostHours = 10_000;

export function isValidHours(text: string): boolean {
  const hours = Number(text);
  return Number.isInteger(hours) && hours >= 1 && hours <= mostHours;
}
