// What a reader is reading, for its recordings: the bani by its BaniDB number, with the Granth BaniDB says it is from (null
// for one gathered from several), or what the screen says for an Ang or a page.
import banis from '@/search/banis.json';
import type { Place } from './logic';

const SOURCE = new Map((banis.banis as { id: number; source: string | null }[]).map((b) => [b.id, b.source]));
export const placeOf = (baniId: number | null, given?: Place): Place => ({ baniId, granth: baniId ? SOURCE.get(baniId) ?? null : null, ...given });
