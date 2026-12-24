// app/seva/board.tsx, loaded when it is opened, with the rest of its part (src/page/areas/seva.ts).
import { lazyPage } from '@/page/LazyPage';
import { seva } from '@/page/areas';

export default lazyPage(() => seva((m) => m.sevaBoard));
