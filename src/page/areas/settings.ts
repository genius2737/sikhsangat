// Settings, the alarm, the Voice Tutor's settings and feedback: one part that loads when one of these screens is first opened (src/page/LazyPage.tsx, docs/WEB-START.md).
// Import it only with import(): a plain import puts it all back into the website's first script.
export { default as settings } from '../../../app/settings';
export { default as alarm } from '../../../app/alarm';
export { default as voice } from '../../../app/voice';
export { default as feedback } from '../../../app/feedback';
