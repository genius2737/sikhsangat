declare const globalThis: any;
const lab = () => globalThis.__lab;
export const speak = (t: string, o: any = {}) => { lab().call('speak', t); setTimeout(() => o.onDone?.(), 80 * Array.from(t).length); };
export const stop = async () => {}, pause = async () => {}, resume = async () => {}, isSpeakingAsync = async () => false;
export const getAvailableVoicesAsync = async () => (lab().voices ?? ['pa-IN', 'hi-IN', 'en-IN']).map((l: string) => ({ language: l, identifier: l, name: l, quality: 'Default' }));
export const maxSpeechInputLength = 4000;
export const VoiceQuality = { Default: 'Default', Enhanced: 'Enhanced' };
