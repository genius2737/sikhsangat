// Lets go of a player that was made with createAudioPlayer. On the phones expo-audio's remove() only takes it off a list: the
// player keeps its sound track and memory until JavaScript happens to clean up. Android gives one app 40 sound tracks, so
// after a few harmonium pages some keys stayed silent ("Cannot create AudioTrack", seen on an emulator, 27 Dec 2026).
// release() frees it at once. Pure, so the tests can use it.
type Player = { pause: () => void; remove: () => void; release?: () => void };
export function freePlayer(p: Player) {
  try { p.pause(); } catch {}
  try { p.remove(); } catch {}
  try { p.release?.(); } catch {}
}
