export function formatDate(date: string, locale?: string): string {
  return format(date, { dateStyle: 'medium' }, locale);
}

export function formatDayAndMonth(date: string, locale?: string): string {
  return format(date, { day: 'numeric', month: 'short' }, locale);
}

function format(date: string, style: Intl.DateTimeFormatOptions, locale?: string): string {
  // A date without a time is read as midnight UTC, so it must also be shown in UTC.
  return new Intl.DateTimeFormat(locale, { ...style, timeZone: 'UTC' }).format(new Date(date));
}
