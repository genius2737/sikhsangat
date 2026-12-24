// Family tree: one part that loads when one of these screens is first opened (src/page/LazyPage.tsx, docs/WEB-START.md).
// Import it only with import(): a plain import puts it all back into the website's first script.
export { default as familytree } from '../../../app/familytree/index';
export { default as familytreeEdit } from '../../../app/familytree/edit';
export { default as familytreePerson } from '../../../app/familytree/person';
export { default as familytreeTree } from '../../../app/familytree/tree';
