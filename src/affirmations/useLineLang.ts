// The language the ready affirmations are shown and spoken in: the language of the page.
import { useChromeLang } from '@/chrome/useChrome';
import type { ListLang } from './logic';
export const useLineLang = (): ListLang => { const l = useChromeLang(); return l === 'pa' || l === 'hi' ? l : 'en'; };
