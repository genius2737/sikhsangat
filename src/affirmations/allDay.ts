// The one On/Off for Positive affirmations: pure rules, no React and no native modules, so Node tests run them.
// What the On/Off card says under the switch on each kind of device.
export type OnOffNote = 'android' | 'noHelper' | 'needsAndroid';
export const onOffNote = (os: 'android' | 'ios' | 'web', hasNative: boolean): OnOffNote =>
  os !== 'android' ? 'needsAndroid' : hasNative ? 'android' : 'noHelper';
