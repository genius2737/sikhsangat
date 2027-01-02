// Settings, its list: what the row "About the app" has to tell, '' nothing.
import { useAppFile } from './appFile';
import { useUpdateReady } from './ready';
import { UPDATE } from './words';
export function useUpdateNews(): string {
  const ready = useUpdateReady(), file = useAppFile();
  return ready ? UPDATE.readyShort : file ? UPDATE.fileShort : '';
}
