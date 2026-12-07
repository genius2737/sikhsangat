// The one learning section. It was two (Learn Gurmukhi: the letters; Learn Punjabi: course, levels and games).
// Pure, no imports, so the tests can run it in Node.
export const LEARN_TITLE = 'Learn Gurmukhi / Punjabi';
// feat_games switches the whole section on; feat_gurmukhi alone switches on only Alphabet and sounds.
export const learnOn = (on: (feature: string) => boolean) => on('games') || on('gurmukhi');
