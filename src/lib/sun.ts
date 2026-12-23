// Works out sunrise, sunset and golden hour on the phone, with no internet.
// The sun's height comes from the standard low-precision almanac formula,
// which is right to about a minute.

const RAD = Math.PI / 180;
const DAY = 86400000;
const MINUTE = 60000;

export function sunHeight(time: number, lat: number, lon: number): number {
  const d = time / DAY + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const long = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const tilt = (23.439 - 0.00000036 * d) * RAD;
  const rightAscension = Math.atan2(Math.cos(tilt) * Math.sin(long), Math.cos(long));
  const declination = Math.asin(Math.sin(tilt) * Math.sin(long));
  const siderealDegrees = ((18.697374558 + 24.06570982441908 * d) % 24) * 15;
  const hour = (siderealDegrees + lon) * RAD - rightAscension;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(declination) + Math.cos(lat * RAD) * Math.cos(declination) * Math.cos(hour)) / RAD;
}

/** The sun is this high (in degrees) when the soft, warm light starts or ends. */
const GOLDEN = 6;
const HORIZON = -0.833;

export type SunTimes = { sunrise: number; morningEnd: number; eveningStart: number; sunset: number };

/** `offset` is the time zone in milliseconds, for example 8 hours for the Philippines. */
export function sunTimes(now: number, lat: number, lon: number, offset: number): SunTimes | null {
  const start = Math.floor((now + offset) / DAY) * DAY - offset;
  const found: Partial<SunTimes> = {};
  let before = sunHeight(start, lat, lon);
  for (let m = 1; m <= 1440; m++) {
    const time = start + m * MINUTE;
    const height = sunHeight(time, lat, lon);
    if (before < HORIZON && height >= HORIZON) found.sunrise = time;
    if (before < GOLDEN && height >= GOLDEN) found.morningEnd = time;
    if (before >= GOLDEN && height < GOLDEN) found.eveningStart = time;
    if (before >= HORIZON && height < HORIZON) found.sunset = time;
    before = height;
  }
  const { sunrise, morningEnd, eveningStart, sunset } = found;
  if (!sunrise || !morningEnd || !eveningStart || !sunset) return null;
  return { sunrise, morningEnd, eveningStart, sunset };
}

export function clock(time: number, offset: number): string {
  const date = new Date(time + offset);
  const h = date.getUTCHours();
  return `${h % 12 || 12}:${String(date.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
