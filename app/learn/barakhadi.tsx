// The page is src/learn/pages/barakhadi.tsx, loaded when it is opened (H1, src/page/LazyPage.tsx).
import { lazyPage } from '@/page/LazyPage';

export default lazyPage(() => import('@/learn/allPages').then((m) => m.barakhadi));
