// app/ask.tsx, loaded when it is opened, with the rest of its part (src/page/areas/ask.ts).
import { lazyPage } from '@/page/LazyPage';
import { ask } from '@/page/areas';

export default lazyPage(() => ask((m) => m.ask));
