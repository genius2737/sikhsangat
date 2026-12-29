// Search, Radio, Paath audio, Library, Vyakhya, SikhNet Play, Amritvela, the lists of links and the Kirtan library of Listen: one part that loads when one of these screens is first opened (src/page/LazyPage.tsx, docs/WEB-START.md).
// Import it only with import(): a plain import puts it all back into the website's first script.
export { default as search } from '../../../app/search';
export { default as kirtanLibrary } from '../../../app/kirtan-library';
export { default as kirtanKaraoke } from '../../../app/kirtan-karaoke';
export { default as radio } from '../../../app/radio';
export { default as paath } from '../../../app/paath/index';
export { default as paathBani } from '../../../app/paath/bani';
export { default as paathMynitnem } from '../../../app/paath/mynitnem';
export { default as library } from '../../../app/library/index';
export { default as libraryArtist } from '../../../app/library/artist';
export { default as libraryArtists } from '../../../app/library/artists';
export { default as libraryAlbum } from '../../../app/library/album';
export { default as libraryKaraoke } from '../../../app/library/karaoke';
export { default as librarySaved } from '../../../app/library/saved';
export { default as myLibrary } from '../../../app/my-library';
export { default as sikhnetPlay } from '../../../app/sikhnet-play';
export { default as history } from '../../../app/history';
export { default as meditative } from '../../../app/meditative';
export { default as videos } from '../../../app/videos';
export { default as katha } from '../../../app/katha';
export { default as dhadi } from '../../../app/dhadi';
export { default as speeches } from '../../../app/speeches';
export { default as vyakhya } from '../../../app/vyakhya/index';
export { default as vyakhyaTopic } from '../../../app/vyakhya/topic';
export { default as amritvela } from '../../../app/amritvela';
export { default as amritvelaRoutine } from '../../../app/amritvela-routine/index';
export { default as amritvelaRoutineRead } from '../../../app/amritvela-routine/read';
export { KirtanLibraryView } from '@/kirtanlibrary/KirtanLibraryView';
