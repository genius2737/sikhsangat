// app/my-gurdwaras.tsx, loaded when it is opened, with the rest of its part (src/page/areas/gurdwaras.ts).
import { lazyPage } from '@/page/LazyPage';
import { gurdwaras } from '@/page/areas';

export default lazyPage(() => gurdwaras((m) => m.myGurdwaras));
