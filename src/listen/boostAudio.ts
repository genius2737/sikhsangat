// The phone app: no Louder yet (its player takes a volume of 1 at most). The website's version is boostAudio.web.ts.
import type { AudioPlayer } from 'expo-audio';
import type { BoostState } from './boost';

export const boostAvailable = (_volume: 'full' | 'mute-only') => false;
export const primeBoost = () => {};
export const applyBoost = async (_player: AudioPlayer, _on: boolean): Promise<BoostState> => 'off';
