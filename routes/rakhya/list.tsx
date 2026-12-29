// app/rakhya/list.tsx, loaded when it is opened, with the rest of its part (src/page/areas/pothi.ts).
import { lazyPage } from '@/page/LazyPage';
import { pothi } from '@/page/areas';

export default lazyPage(() => pothi((m) => m.rakhyaList), 'Sankat Mochan Shabad');
