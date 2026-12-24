// app/calendar.tsx, loaded when it is opened, with the rest of its part (src/page/areas/calendar.ts).
import { lazyPage } from '@/page/LazyPage';
import { calendar } from '@/page/areas';

export default lazyPage(() => calendar((m) => m.calendar));
