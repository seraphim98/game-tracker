/** Keeps a saved platform on offer, even if IGDB no longer lists it. */
export function platformChoices(listed: string[], saved: string | null): string[] {
  return [...new Set([...listed, ...(saved === null ? [] : [saved])])];
}
