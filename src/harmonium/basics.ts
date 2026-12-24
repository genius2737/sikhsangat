// Two facts of the harmonium that the Voice Tutor needs in Learn Gurmukhi too, apart from the keyboard rules (./logic.ts) and the
// lessons (./course.ts), which load with Learn Harmonium. No imports.
export const MIDDLE_SA = 12; // key of madhya (middle) Sa; notation offsets count from here

// Punjabi words here have not been checked by a Punjabi speaker yet (PA_REVIEW in ./course.ts).
export const SWARA_PA: Record<string, string> = { Sa: 'ਸਾ', Re: 'ਰੇ', Ga: 'ਗਾ', Ma: 'ਮਾ', Pa: 'ਪਾ', Dha: 'ਧਾ', Ni: 'ਨੀ' };
