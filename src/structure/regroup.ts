// Whether Granths and Gutkas are regrouped, for More and the lists; the tree itself (./tree.ts) loads with Granths and Gutkas.
import { useContent } from '@/content';

// The regroup needs both screens it fills: Granths and Banis (feat_sources) and Gutkas and Pothi Sahib.
export const useRegroup = () => { const { on } = useContent(); return on('granths_regroup') && on('sources') && on('gutkas_pothi'); };
