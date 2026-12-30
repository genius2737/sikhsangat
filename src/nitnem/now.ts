// Which Nitnem belongs to this hour (feat_home_nitnem_now): morning from 4 AM, evening from 4 PM, night from 8 PM.
// No imports, so `npm run test:nitnem` can load it in Node.
export type NitnemTime = 'Morning' | 'Evening' | 'Night';
export const nitnemNow = (hour: number): NitnemTime => (hour >= 4 && hour < 16 ? 'Morning' : hour >= 16 && hour < 20 ? 'Evening' : 'Night');

// The day's Nitnem in its three parts, with Ardas closing each one (M6), as it is done after every group. `ardas` is null
// while feat_nitnem_ardas is off.
export const TIMES: readonly NitnemTime[] = ['Morning', 'Evening', 'Night'];
type Timed = { id: number; when: string };
export function nitnemGroups<B extends Timed, A extends Timed>(list: readonly B[], ardas: A | null): Record<NitnemTime, (B | A)[]> {
  const part = (when: NitnemTime) => [...list.filter((b) => b.when === when), ...(ardas ? [ardas] : [])];
  return { Morning: part('Morning'), Evening: part('Evening'), Night: part('Night') };
}

// Ardas is one text in three places: read through in the morning it is marked for the morning only. The mark is kept in
// the day's list of what was read, beside the bani's own key.
export const ARDAS_KEY = 'src:bani:24:s';
export const ardasMark = (when: NitnemTime) => `ardas@${when}`;

// The part of the day a list of banis is (the list a bani was opened from): Ardas read there closes that part, whatever the
// hour is. Rehras Sahib at a quarter past eight, or the morning's banis before four, still end with their own Ardas. null:
// not a part of the day.
export function partOfDay(list: readonly Timed[], ids: readonly number[] | undefined): NitnemTime | null {
  const parts = new Set(list.filter((b) => ids?.includes(b.id)).map((b) => b.when));
  return parts.size === 1 ? ([...parts][0] as NitnemTime) : null;
}

// Start opens the bani of this hour (at 8 pm Kirtan Sohila, not Japji Sahib): the first one not read yet in that part of
// the day, or in the part chosen; when it is all read, the first still unread later in the day, else that part's first.
export function startBani<B extends Timed>(groups: Record<NitnemTime, B[]>, isRead: (b: B, when: NitnemTime) => boolean, hour: number, chosen?: NitnemTime | null): B | null {
  const now = chosen ?? nitnemNow(hour);
  const later = chosen ? [chosen] : TIMES.slice(TIMES.indexOf(now));
  for (const when of later) { const b = groups[when].find((x) => !isRead(x, when)); if (b) return b; }
  return groups[now][0] ?? null;
}
