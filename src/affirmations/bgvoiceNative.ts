// The Android helper for the background voice (modules/sangat-bgvoice): a foreground service with a media-style
// notification (Pause/Play, Stop), audio focus and a partial wake lock, plus the three permission screens.
// On the web, on iPhone and in Expo Go it is null, and every caller checks for that first.
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';

// 'other-sound': another player started, or was already playing. 'focus-held': nothing else plays, so the voice may sound.
// 'on': turned on by the service itself (Turn on in the notification); 'battery': it stopped at the battery stop.
export type ServiceAction = import('./bgvoice').VoiceEvent | 'on' | 'battery';
type NativeBgVoice = {
  overlayInBuild(): boolean;
  soundState(): 'incall' | 'other' | 'free';
  canDrawOverlays(): boolean;
  notificationsAllowed(): boolean;
  batteryOptimisationIgnored(): boolean;
  isRunning(): boolean;
  isPlaying(): boolean; // false while paused
  setSound(on: boolean): boolean; // true when the voice or a background sound is on, false for words only
  openOverlaySettings(): boolean;
  openNotificationSettings(): boolean;
  openBatterySettings(): boolean;
  exactAlarmsAllowed(): boolean; // for the Gurbani alarm (src/alarm/exact.ts)
  openExactAlarmSettings(): boolean;
  batteryInfo(): { level: number; charging: boolean };
  start(title: string, text: string, pause: string, play: string, stop: string): boolean;
  setPlaying(on: boolean, text: string): boolean;
  stop(): boolean;
  minimise(): boolean;
  // Positive affirmations over other apps (OverlayLayer.kt, inside the same service): lines and timing as JSON, see overlay.ts.
  overlayConfigure(json: string): boolean;
  overlayClear(): boolean;
  overlaySession(): string | null;
  setAppForeground(on: boolean): boolean;
  // Notification words and the "start again after the phone restarts" choice (allDayText.ts notificationWords), as JSON.
  allDaySetup(json: string): boolean;
  // Whether this build has the restart helper (plugins/withAllDay.js).
  restartInBuild(): boolean;
  // Completely silent (src/silent/make.ts); an older build has neither.
  silentFile?(path: string): Promise<{ uri: string; levels: string; seconds: number }>;
  silentLine?(text: string, voice: string, rate: number): Promise<{ uri: string; levels: string; seconds: number }>;
  // Silent while it plays, for a recording of any length (src/silent/trackEnv.ts). player: one of expo-audio. true: the player is as
  // asked, and has let go of what it held; the recording is loaded after that. silentBars: figures 0 to 9, the newest last.
  silentLive?(player: object, on: boolean): boolean;
  silentBars?(player: object, seconds: number, count: number): string;
  addListener(event: 'onAction', listener: (e: { action: ServiceAction }) => void): { remove(): void };
};
export const native = Platform.OS === 'android' ? requireOptionalNativeModule<NativeBgVoice>('SangatBgVoice') : null;

export type PermKey = 'overlay' | 'battery' | 'notifications';
export type PermState = Record<PermKey, boolean>;
export function readPermissions(): PermState | null {
  if (!native) return null;
  try { return { overlay: native.canDrawOverlays(), battery: native.batteryOptimisationIgnored(), notifications: native.notificationsAllowed() }; } catch { return null; }
}
// The permissions this build really uses, in the order they are shown.
export function permissionKeys(): PermKey[] {
  let overlay = false;
  try { overlay = !!native?.overlayInBuild(); } catch {}
  return overlay ? ['overlay', 'battery', 'notifications'] : ['battery', 'notifications'];
}
// Whether this build may show Android's own battery question (extra.askBattery in app.json, see plugins/withBgVoice.js; not in the
// first store release). Without it there is no battery button: the words say where
// the person finds it in the phone's own settings (no screen opens those itself: src/links/open.ts).
export const ASK_BATTERY = Constants.expoConfig?.extra?.askBattery === true;
export function openPermission(k: PermKey): boolean {
  if (!native) return false;
  try { return k === 'overlay' ? native.openOverlaySettings() : k === 'battery' ? native.openBatterySettings() : native.openNotificationSettings(); } catch { return false; }
}
export function readBattery(): { level: number | null; charging: boolean } {
  try { const b = native?.batteryInfo(); return b ? { level: b.level >= 0 ? b.level : null, charging: !!b.charging } : { level: null, charging: false }; } catch { return { level: null, charging: false }; }
}