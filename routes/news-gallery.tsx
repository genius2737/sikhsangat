// app/news-gallery.tsx, loaded when it is opened, with the rest of its part (src/page/areas/news.ts).
import { lazyPage } from '@/page/LazyPage';
import { news } from '@/page/areas';

export default lazyPage(() => news((m) => m.newsGallery));
