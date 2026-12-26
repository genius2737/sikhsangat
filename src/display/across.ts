// A computer window with room for things side by side: the side menu is showing and the wide `gridColumn` takes two or more
// columns of rows (src/layout.ts listColumns). Home, the Calendar and the Library lists place their parts by it.
import { listColumns } from '@/layout';
import { useDisplay } from './context';

export function useRowColumns() {
  const d = useDisplay();
  return d.side ? listColumns((d.grid ?? d.column) - 40, d.appText) : 1; // 40: the page's padding, 20 each side
}
export const useAcross = () => useRowColumns() > 1;
