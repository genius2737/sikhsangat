// The website is always the newest: there is nothing to check (useVersion.ts is the phone's).
import type { UpdateState } from './state';
export type Version = { row: UpdateState | null; press: () => void; checkedAt: number; file: string };
export const useVersion = (): Version => ({ row: null, press: () => {}, checkedAt: 0, file: '' });
