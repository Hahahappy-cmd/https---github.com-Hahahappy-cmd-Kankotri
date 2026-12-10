/** Interpret ISO wall time in an IANA timezone, independently of the guest's timezone. Explicit offsets are preserved. */
export function zonedDate(value: string | null | undefined, timeZone: string): Date | null {
  if (!value) return null;
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const date = new Date(value);
    return Number.isNaN(+date) ? null : date;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return null;
  const [, y, m, d, h, min, s = '0'] = match;
  const wall = Date.UTC(+y, +m - 1, +d, +h, +min, +s);
  const check = new Date(wall);
  if (
    check.getUTCFullYear() !== +y ||
    check.getUTCMonth() !== +m - 1 ||
    check.getUTCDate() !== +d ||
    +h > 23 ||
    +min > 59 ||
    +s > 59
  )
    return null;
  let guess = wall;
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    for (let i = 0; i < 3; i++) {
      const parts = Object.fromEntries(
        formatter.formatToParts(guess).map((p) => [p.type, p.value]),
      );
      const represented = Date.UTC(
        +parts.year,
        +parts.month - 1,
        +parts.day,
        +parts.hour,
        +parts.minute,
        +parts.second,
      );
      const corrected = guess + wall - represented;
      if (corrected === guess) break;
      guess = corrected;
    }
    return new Date(guess);
  } catch {
    return null;
  }
}
export function formatDate(
  value: string | null,
  timezone: string,
  language: string,
  options?: Intl.DateTimeFormatOptions,
) {
  const date = zonedDate(value, timezone);
  if (!date) return null;
  return new Intl.DateTimeFormat(language === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
    timeZone: timezone,
  }).format(date);
}
export function formatTime(value: string | null, timezone: string, language: string) {
  const date = zonedDate(value, timezone);
  if (!date) return null;
  if (language === 'gu') {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value);
    const digits = (v: number, minimumIntegerDigits = 1) =>
      new Intl.NumberFormat('gu-IN-u-nu-gujr', { minimumIntegerDigits, useGrouping: false }).format(
        v,
      );
    const period = hour < 12 ? 'સવારે' : hour < 16 ? 'બપોરે' : hour < 20 ? 'સાંજે' : 'રાત્રે';
    return `${period} ${digits(hour % 12 || 12)}:${digits(minute, 2)} કલાકે`;
  }
  return new Intl.DateTimeFormat(language === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(date)
    .replace(/am|pm/gi, (value) => value.toUpperCase());
}
export function countdownParts(target: number, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((target - now) / 1000));
  return [
    Math.floor(seconds / 86400),
    Math.floor((seconds % 86400) / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ];
}
