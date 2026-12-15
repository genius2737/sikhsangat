// Seva as a private diary (feat_seva_private_diary, off by default): no points, no totals, no leaderboard; only the
// days a paath or mala was done, kept for the person alone. The words are English in every app language until a native
// reader has checked a Punjabi and a Hindi version (notes/219-home-desktop-and-missing-basics.md).
export const DIARY = {
  heart: 'This is your private diary. Only you see it. Devotion is not a contest.',
  today: (paath: number, mala: number) => `Today: ${paath} ${paath === 1 ? 'paath' : 'paaths'}, ${mala} ${mala === 1 ? 'mala' : 'malas'}`,
  days: 'Your days',
};
