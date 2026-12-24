// app/familytree/person.tsx, loaded when it is opened, with the rest of its part (src/page/areas/familytree.ts).
import { lazyPage } from '@/page/LazyPage';
import { familytree } from '@/page/areas';

export default lazyPage(() => familytree((m) => m.familytreePerson));
