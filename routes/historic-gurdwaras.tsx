// app/historic-gurdwaras.tsx, loaded when it is opened, with the rest of its part (src/page/areas/reading.ts).
import { lazyPage } from '@/page/LazyPage';
import { reading } from '@/page/areas';

export default lazyPage(() => reading((m) => m.historicGurdwaras));
