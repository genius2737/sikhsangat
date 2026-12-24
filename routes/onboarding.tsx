// app/onboarding.tsx, loaded when it is opened, with the rest of its part (src/page/areas/onboarding.ts).
import { lazyPage } from '@/page/LazyPage';
import { onboarding } from '@/page/areas';
import { withTexts } from '@/onboarding/loadTexts';

export default lazyPage(() => withTexts(() => onboarding((m) => m.onboarding)));
