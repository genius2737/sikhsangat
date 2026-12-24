// app/sing/[id].tsx, loaded when it is opened, with the rest of its part (src/page/areas/sing.ts).
import { lazyPage } from '@/page/LazyPage';
import { sing } from '@/page/areas';

export default lazyPage(() => sing((m) => m.sing), 'Sing');
