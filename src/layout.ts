// How wide a page may be. On a phone the screen is the page. On a wide website screen a page stretched across the whole
// window is hard to read, so the app sits in a centred column (the same colour fills the sides). Nothing changes below
// this width, and nothing changes in the phone app.
export const PAGE_MAX_WIDTH = 960;

export const pageFrame = (os: string, max = PAGE_MAX_WIDTH) =>
  os === 'web' ? ({ flex: 1, width: '100%' as const, maxWidth: max, alignSelf: 'center' as const }) : ({ flex: 1 });
