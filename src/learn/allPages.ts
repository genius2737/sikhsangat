// Every page of Learn, as one part that loads when one of them is first opened (H1, src/page/LazyPage.tsx). Import it only
// with import(), from the route files in app/learn: a plain import puts it all back into the first script.
import './lesson'; // the Punjabi and Hindi of the lessons, first
export { default as barakhadi } from './pages/barakhadi';
export { default as course } from './pages/course';
export { default as home } from './pages/index';
export { default as letters } from './pages/letters';
export { default as level } from './pages/level';
export { default as missed } from './pages/missed';
export { default as placement } from './pages/placement';
export { default as play } from './pages/play';
export { default as progress } from './pages/progress';
export { default as record } from './pages/record';
export { default as speak } from './pages/speak';
export { default as step } from './pages/step';
export { default as talk } from './pages/talk';
