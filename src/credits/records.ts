// Every picture shown in the app, with where it came from (job 121). The Credits page (app/credits.tsx) lists all of
// them. A picture is added here only when its licence is clear: Public Domain, CC0, CC BY or CC BY-SA from Wikimedia
// Commons, the owner's own photo, or artwork we commissioned. Anything doubtful is left out and listed in
// notes/121-design-polish.md for the owner.

export type ImageRecord = {
  id: string;
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  source: string; // the page the picture came from
  checked: string; // date the licence was checked (YYYY-MM-DD)
  note: string; // what was changed, if anything
};

// Photographs of Darbar Sahib and other gurdwaras (shown on the Home hero when Design polish is on).
export const PHOTOS: ImageRecord[] = [
  {
    id: 'darbar-sahib-01',
    title: 'Golden Temple, Amritsar 01',
    author: 'Bernard Gagnon',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Golden_Temple,_Amritsar_01.jpg',
    checked: '2026-12-14',
    note: 'Resized to 1280 px wide by Wikimedia Commons; shown cropped to a wide band. Shared under the same licence.',
  },
];

// Guru pictures the owner has approved by eye, each with a clear licence. Empty: no safely licensed picture has been
// approved yet, so every Guru shows the plain text card. Shown only when feat_guru_images is on. Never edit a face,
// never put one behind text, a button, an advert or anything stepped on, never in the affirmation overlay.
export type GuruImage = ImageRecord & { guruId: string; approvedBy: string; approvedOn: string };
export const GURU_IMAGES: GuruImage[] = [];

export const allRecords = (): ImageRecord[] => [...PHOTOS, ...GURU_IMAGES];
export const guruImageFor = (guruId: string) => GURU_IMAGES.find((g) => g.guruId === guruId);
