// Every word the Nitnem folder with ragis shows (feat_nitnem_folder). English first. Punjabi (PA) and Hindi (HI) are
// marked needs-review until a native speaker has read them (docs/FAVOURITES.md). Bani titles and ragi names come from
// the Library as they are; Gurbani text is not used here.
export const N = {
  add: 'Add to my Nitnem',
  in: 'In my Nitnem',
  addLabel: (title: string, ragi: string) => `Add to my Nitnem: ${title}${ragi ? `, ${ragi}` : ''}`,
  inLabel: (title: string, ragi: string) => `In my Nitnem, tap to remove: ${title}${ragi ? `, ${ragi}` : ''}`,
  added: 'Added to my Nitnem.',
  removed: 'Taken out of my Nitnem. It stays in Favourites.',
  ragi: (name: string) => `Ragi: ${name}`,
  noRagi: 'Ragi not named',
  playAll: 'Play all of my Nitnem',
  playing: 'Starting my Nitnem...',
  empty: 'No recitations yet. Open a bani, choose a ragi, and tap Add to my Nitnem.',
  up: (title: string) => `Move up: ${title}`,
  down: (title: string) => `Move down: ${title}`,
  position: (i: number, n: number) => `${i} of ${n}`,
  missing: (n: number) => (n === 1 ? '1 recitation is not available now and was skipped.' : `${n} recitations are not available now and were skipped.`),
  none: 'None of these recitations can be played now. They need the internet.',
  tooMany: (n: number) => `The first ${n} recitations play. Take some out to hear the rest.`,
  resumeAt: 'Resumes where you left off',
};
export const PA_REVIEW = 'needs-review' as const; // every string below needs a native Punjabi check
export const PA = { add: 'ਨਿਤਨੇਮ ਫੋਲਡਰ ਵਿੱਚ ਜੋੜੋ', in: 'ਨਿਤਨੇਮ ਫੋਲਡਰ ਵਿੱਚ', playAll: 'ਪੂਰਾ ਨਿਤਨੇਮ ਫੋਲਡਰ ਚਲਾਓ', ragi: 'ਰਾਗੀ' };
export const HI_REVIEW = 'needs-review' as const; // every string below needs a native Hindi check
export const HI = { add: 'नितनेम फ़ोल्डर में जोड़ें', in: 'नितनेम फ़ोल्डर में', playAll: 'पूरा नितनेम फ़ोल्डर चलाएँ', ragi: 'रागी' };
