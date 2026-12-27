import React from 'react';
declare const globalThis: any;
const lab = () => globalThis.__lab;
// A player that keeps (virtual) time while it plays, so a page that follows a recording moves on.
export class AudioPlayer {
  volume = 1; loop = false; playing = false; duration = 30; isLoaded = true; muted = false; shouldCorrectPitch = true; playbackRate = 1; at = 0; since = 0; id = Math.random(); subs = new Set<any>();
  constructor(public source: any) {}
  get currentTime() { return this.playing ? Math.min(this.duration, this.at + ((Date.now() - this.since) / 1000) * this.playbackRate) : this.at; }
  play() { if (!this.playing) { this.playing = true; this.since = Date.now(); } lab().call('play', String(this.source?.uri ?? this.source)); this.say(); }
  pause() { this.at = this.currentTime; this.playing = false; lab().call('pause', ''); this.say(); }
  async seekTo(s: number) { this.at = s; this.since = Date.now(); this.say(); }
  replace(s: any) { this.source = s; this.at = 0; this.playing = false; lab().call('replace', String(s?.uri ?? s)); }
  setPlaybackRate(r: number) { this.playbackRate = r; } remove() { this.playing = false; } release() {}
  setActiveForLockScreen() {} updateLockScreenMetadata() {} clearLockScreenControls() {}
  addListener(_: string, f: any) { this.subs.add(f); return { remove: () => this.subs.delete(f) }; }
  say() { const s = this.currentStatus; this.subs.forEach((f) => f(s)); }
  get currentStatus() { return { id: this.id, currentTime: this.currentTime, duration: this.duration, playing: this.playing, isLoaded: true, isBuffering: false, didJustFinish: this.playing && this.currentTime >= this.duration, playbackRate: this.playbackRate, loop: this.loop, mute: false, playbackState: 'readyToPlay', timeControlStatus: this.playing ? 'playing' : 'paused', reasonForWaitingToPlay: '' }; }
}
export const createAudioPlayer = (s: any) => new AudioPlayer(s);
export const useAudioPlayer = (s: any) => React.useMemo(() => new AudioPlayer(s), []);
export const useAudioPlayerStatus = (p: AudioPlayer) => { const [, k] = React.useReducer((n: number) => n + 1, 0); React.useEffect(() => { const s = p.addListener('x', k); const t = setInterval(() => { if (p.playing) k(); }, 250); return () => { s.remove(); clearInterval(t); }; }, [p]); return p.currentStatus; };
export const setAudioModeAsync = async () => {}, setIsAudioActiveAsync = async () => {};
export const getRecordingPermissionsAsync = async () => ({ granted: !!lab().mic, canAskAgain: true, status: 'undetermined' });
export const requestRecordingPermissionsAsync = async () => { lab().call('askMic', ''); return { granted: lab().mic !== false, canAskAgain: true, status: 'granted' }; };
export const requestNotificationPermissionsAsync = async () => ({ granted: true });
export const useAudioStream = (o: any) => { React.useEffect(() => { lab().micSink = o.onBuffer; return () => { lab().micSink = null; }; }); return { stream: { start: async () => lab().call('micStart', ''), stop: () => lab().call('micStop', ''), release() {} } }; };
export const useAudioRecorder = () => React.useMemo(() => ({ prepareToRecordAsync: async () => {}, record: () => lab().call('record', ''), stop: async () => lab().call('recordStop', ''), uri: 'file:///rec.m4a', isRecording: false, currentTime: 0, getStatus: () => ({ isRecording: false, durationMillis: 0 }) }), []);
export const useAudioRecorderState = () => ({ isRecording: false, durationMillis: 0, metering: -60 });
export const RecordingPresets = { HIGH_QUALITY: {}, LOW_QUALITY: {} };
export const AudioModule: any = { AudioRecorder: class { async prepareToRecordAsync() {} record() {} async stop() {} } };
