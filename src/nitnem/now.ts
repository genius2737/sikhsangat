// Which Nitnem belongs to this hour (feat_home_nitnem_now): morning from 4 AM, evening from 4 PM, night from 8 PM.
// No imports, so `npm run test:nitnem` can load it in Node.
export type NitnemTime = 'Morning' | 'Evening' | 'Night';
export const nitnemNow = (hour: number): NitnemTime => (hour >= 4 && hour < 16 ? 'Morning' : hour >= 16 && hour < 20 ? 'Evening' : 'Night');
