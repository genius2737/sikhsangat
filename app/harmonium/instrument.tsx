// The page is src/harmonium/pages/instrument.tsx, loaded when it is opened (H1, src/page/LazyPage.tsx).
import { lazyPage } from '@/page/LazyPage';

export default lazyPage(() => import('@/harmonium/allPages').then((m) => m.instrument));
