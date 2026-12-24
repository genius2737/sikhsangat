// app/amritvela-routine/read.tsx, loaded when it is opened, with the rest of its part (src/page/areas/listening.ts).
import { lazyPage } from '@/page/LazyPage';
import { listening } from '@/page/areas';

export default lazyPage(() => listening((m) => m.amritvelaRoutineRead), 'Amritvela');
