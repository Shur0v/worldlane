export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// A calendar day or a wall-clock schedule is already in the editorial timezone.
export function editorialDay(value: string, timezone = 'Asia/Dhaka'): string {
  const day = value.slice(0, 10);
  if (!isCalendarDate(day)) return '';
  if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return day;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const { year, month, day: dateDay } = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${year.padStart(4, '0')}-${month}-${dateDay}`;
}

export function formatEditorialDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...(isCalendarDate(dateString) ? { timeZone: 'UTC' } : {}),
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return formatEditorialDate(dateString);
  } catch {
    return dateString;
  }
}
