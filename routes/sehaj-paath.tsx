// app/sehaj-paath.tsx, loaded when it is opened, with the rest of its part (src/page/areas/sggs.ts).
import { lazyPage } from '@/page/LazyPage';
import { sggs } from '@/page/areas';

export default lazyPage(() => sggs((m) => m.sehajPaath));
