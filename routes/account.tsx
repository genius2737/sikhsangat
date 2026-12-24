// app/account.tsx, loaded when it is opened, with the rest of its part (src/page/areas/account.ts).
import { lazyPage } from '@/page/LazyPage';
import { account } from '@/page/areas';

export default lazyPage(() => account((m) => m.account));
