// app/feedback.tsx, loaded when it is opened, with the rest of its part (src/page/areas/settings.ts).
import { lazyPage } from '@/page/LazyPage';
import { settings } from '@/page/areas';

export default lazyPage(() => settings((m) => m.feedback));
