import { store } from './store.ts';

const { days, from, to, minutes, aheadDays } = store.fittings;
const two = (n: number) => String(n).padStart(2, '0');

/** The days you can book, starting tomorrow. */
export function openDays(today: Date): Date[] {
  return Array.from({ length: aheadDays }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1)).filter(day => days.includes(day.getDay()));
}

/** Start times through the day, like '10:45'. The last one still ends before closing. */
export const openTimes: string[] = Array.from({ length: Math.floor(((to - from) * 60) / minutes) }, (_, i) => from * 60 + i * minutes).map(start => `${two(Math.floor(start / 60))}:${two(start % 60)}`);

export const dayKey = (day: Date) => `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
export const dayName = (day: Date, short = false) => day.toLocaleDateString(store.locale, { weekday: short ? 'short' : 'long', day: 'numeric', month: short ? 'short' : 'long' });

/** A calendar file for the fitting, in the shop's own time. */
export function calendarFile({ day, time, text, now }: { day: string; time: string; text: string; now: Date }) {
  const start = new Date(`${day}T${time}:00`);
  const end = new Date(start.getTime() + minutes * 60_000);
  const local = (at: Date) => `${at.getFullYear()}${two(at.getMonth() + 1)}${two(at.getDate())}T${two(at.getHours())}${two(at.getMinutes())}00`;
  const safe = (value: string) => value.replace(/[\\;,]/g, '\\$&').replaceAll('\n', '\\n');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${safe(store.name)}//Fittings//EN`,
    'BEGIN:VEVENT',
    `UID:${local(start)}-${now.getTime()}@${store.short.toLowerCase()}`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART:${local(start)}`, `DTEND:${local(end)}`,
    `SUMMARY:${safe(`Fitting at ${store.name}`)}`,
    ...(store.address ? [`LOCATION:${safe(store.address)}`] : []),
    `DESCRIPTION:${safe(text)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  // the format wants lines of 75 bytes at most, the rest carried over with a space in front
  const bytes = new TextEncoder();
  return lines.flatMap(line => {
    const parts: string[] = [];
    let part = '';
    for (const letter of line) {
      if (bytes.encode(part + letter).length > 74) { parts.push(part); part = ' '; }
      part += letter;
    }
    return [...parts, part];
  }).join('\r\n') + '\r\n';
}
