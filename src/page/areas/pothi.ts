// Kirtan Pothi: one part that loads when one of these screens is first opened (src/page/LazyPage.tsx, docs/WEB-START.md).
// Import it only with import(): a plain import puts it all back into the website's first script.
export { default as pothi } from '../../../app/pothi/index';
export { default as pothiGutka } from '../../../app/pothi/gutka';
export { default as pothiList } from '../../../app/pothi/list';
export { default as pothiShabad } from '../../../app/pothi/shabad';
export { default as rakhya } from '../../../app/rakhya/index';
export { default as rakhyaList } from '../../../app/rakhya/list';
export { default as rakhyaShabad } from '../../../app/rakhya/shabad';
export { default as rakhiya } from '../../../app/rakhya/rakhiya';
// The Saved page is here too: it shows the shabads of Sankat Mochan (src/rakhya/saved.ts), whose list must not be in two parts, or
// everybody loads it at the first opening (docs/WEB-START.md).
export { default as favorites } from '../../../app/favorites';
