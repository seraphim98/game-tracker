export function formatDate(date: string, locale?: string): string {
  // A date without a time is read as midnight UTC, so it must also be shown in UTC.
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));
}
