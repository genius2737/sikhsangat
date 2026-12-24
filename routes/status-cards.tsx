// app/status-cards.tsx, loaded when it is opened, with the rest of its part (src/page/areas/saved.ts).
import { lazyPage } from '@/page/LazyPage';
import { saved } from '@/page/areas';

export default lazyPage(() => saved((m) => m.statusCards), 'Status cards');
