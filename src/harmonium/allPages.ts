// Every page of Learn Harmonium, as one part that loads when one of them is first opened (H1, src/page/LazyPage.tsx). Import it only
// with import(), from the route files in app/harmonium: a plain import puts it all back into the first script.
export { default as day } from './pages/day';
export { default as days } from './pages/days';
export { default as drone } from './pages/drone';
export { default as gamePlay } from './pages/game-play';
export { default as game } from './pages/game';
export { default as glossary } from './pages/glossary';
export { default as home } from './pages/index';
export { default as instrument } from './pages/instrument';
export { default as key } from './pages/key';
export { default as lesson } from './pages/lesson';
export { default as missed } from './pages/missed';
export { default as play } from './pages/play';
export { default as practice } from './pages/practice';
export { default as shabad } from './pages/shabad';
export { default as shabads } from './pages/shabads';
export { default as step } from './pages/step';
export { default as tutorPlay } from './pages/tutor-play';
export { default as tutor } from './pages/tutor';
// The keys to play along on the karaoke card (src/library/KirtanHarmonium.tsx), which are made of the same parts.
export { default as HarmoniumKeys } from '@/library/HarmoniumKeys';
