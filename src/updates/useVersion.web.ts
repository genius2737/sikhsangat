// The website is always the newest: there is nothing to check (useVersion.ts is the phone's).
import type { UpdateState } from './state';
export const useVersion = (): { row: UpdateState | null; press: () => void } => ({ row: null, press: () => {} });
