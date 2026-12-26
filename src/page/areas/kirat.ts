// Kirat: one part that loads when one of these screens is first opened (src/page/LazyPage.tsx, docs/WEB-START.md).
// Import it only with import(): a plain import puts it all back into the website's first script.
export { default as kirat } from '../../../app/kirat/index';
export { default as kiratOne } from '../../../app/kirat/[id]';
export { default as kiratMine } from '../../../app/kirat/mine';
export { default as kiratPost } from '../../../app/kirat/post';
export { default as professionals } from '../../../app/professionals/index';
export { default as professionalsRegister } from '../../../app/professionals/register';
export { default as professionalsMine } from '../../../app/professionals/mine';
