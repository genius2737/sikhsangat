// app/affirmations/lists.tsx, loaded when it is opened, with the rest of its part (src/page/areas/affirmations.ts).
import { lazyPage } from '@/page/LazyPage';
import { affirmations } from '@/page/areas';

export default lazyPage(() => affirmations((m) => m.affirmationsLists), 'Positive affirmations');
