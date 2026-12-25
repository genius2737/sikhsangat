// app/professionals/register.tsx, loaded when it is opened, with the rest of its part (src/page/areas/kirat.ts).
import { lazyPage } from '@/page/LazyPage';
import { kirat } from '@/page/areas';

export default lazyPage(() => kirat((m) => m.professionalsRegister));
