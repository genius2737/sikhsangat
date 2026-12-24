// app/names.tsx, loaded when it is opened, with the rest of its part (src/page/areas/names.ts).
import { lazyPage } from '@/page/LazyPage';
import { names } from '@/page/areas';

export default lazyPage(() => names((m) => m.names));
