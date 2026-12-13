// Job 102: lets openLink (not a React hook) reach the switch and the player. LinksBridge (Bridge.tsx) fills it in.
import type { ListenItem } from '../listen/logic';

let enabled = false;
let player: ((it: ListenItem) => void) | null = null;

export const setInAppLinks = (on: boolean) => { enabled = on; };
export const setLinkPlayer = (p: ((it: ListenItem) => void) | null) => { player = p; };
export const inAppLinksOn = () => enabled;
export const linkPlayer = () => player;

