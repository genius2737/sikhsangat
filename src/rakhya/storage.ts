// The shabads of Sankat Mochan Shabad, with this phone's counts and choices (./practice).
import raw from '@/data/sankat_mochan.json';
import { collection } from './collection';

export const C = collection(raw as { needs: unknown; rows: unknown });
export { change, countOne, usePractice } from './practice';
