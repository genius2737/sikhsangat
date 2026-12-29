// app/rakhya/shabad.tsx, loaded when it is opened, with the rest of its part (src/page/areas/pothi.ts).
import { lazyPage } from '@/page/LazyPage';
import { pothi } from '@/page/areas';

export default lazyPage(() => pothi((m) => m.rakhyaShabad), 'Sankat Mochan Shabad');
