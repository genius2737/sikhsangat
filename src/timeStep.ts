// The steps of the hour and minute dials (src/TimePicker.tsx). Pure, so the tests read them in plain node.
export type Time = { hour: number; minute: number };
export const MINUTE_STEP = 5;
const DAY = 24 * 60;

const from = (total: number): Time => { const t = ((total % DAY) + DAY) % DAY; return { hour: Math.floor(t / 60), minute: t % 60 }; };

export const stepHour = ({ hour, minute }: Time, by: number): Time => from((hour + by) * 60 + minute);

// The next or the previous five minutes. Past the hour the hour goes with it: five minutes before 6:00 is 5:55, not 6:55,
// and five minutes after 6:55 is 7:00 (critique H40). A time that is not on a five (6:03) goes to the five on that side.
export function stepMinute({ hour, minute }: Time, by: 1 | -1): Time {
  const total = hour * 60 + minute;
  return from(by > 0 ? (Math.floor(total / MINUTE_STEP) + 1) * MINUTE_STEP : (Math.ceil(total / MINUTE_STEP) - 1) * MINUTE_STEP);
}

// A key on a dial that has the focus, on the website: up and right are later, down and left earlier, Page keys go further.
// null for any other key, which is then left to the page.
export function keyStep(key: string | undefined, dial: 'hour' | 'minute', t: Time): Time | null {
  const go = (by: 1 | -1) => (dial === 'hour' ? stepHour(t, by) : stepMinute(t, by));
  if (key === 'ArrowUp' || key === 'ArrowRight') return go(1);
  if (key === 'ArrowDown' || key === 'ArrowLeft') return go(-1);
  if (key === 'PageUp') return dial === 'hour' ? stepHour(t, 6) : from(t.hour * 60 + t.minute + 15);
  if (key === 'PageDown') return dial === 'hour' ? stepHour(t, -6) : from(t.hour * 60 + t.minute - 15);
  return null;
}
