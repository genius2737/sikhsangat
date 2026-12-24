// app/welcome.tsx, loaded when it is opened, with the rest of its part (src/page/areas/account.ts).
import { lazyPage } from '@/page/LazyPage';
import { account } from '@/page/areas';
import { withTexts } from '@/onboarding/loadTexts';

export default lazyPage(() => withTexts(() => account((m) => m.welcome)));
