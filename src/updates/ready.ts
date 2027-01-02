// The update that is on this phone and waits to be used: its id, '' none. The line at the bottom and the row in Settings ask the same place
// (asker.ts), so they never say two things.
import { useAsker } from './asker';

export const useUpdateReady = (): string => useAsker().readyId;
