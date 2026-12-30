// app/how-video.tsx, loaded when it is opened (src/page/areas/howto.ts).
import { lazyPage } from '@/page/LazyPage';
import { howto } from '@/page/areas';

export default lazyPage(() => howto((m) => m.howVideo));
