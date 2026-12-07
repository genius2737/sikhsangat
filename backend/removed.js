// Library recordings the owner removed. Do not take an id off this list: it is what stops a CSV re-import, an old
// library.json or loudness.json, a new loudness run or a phone's saved-for-offline list from bringing it back.
// A track id is the hash of its audio link (library.js trackId), so the same link always gets the same id.
// Shared with the app (src/library/logic.ts). Zero dependencies.

// 3 Dec 2026: the owner deleted these three audio files because they were damaged.
const REMOVED_TRACKS = Object.freeze(['7925830c9edb', 'c01b4fcb7999', 'd8e3f8136c4b']);
const isRemovedTrack = (id) => REMOVED_TRACKS.includes(id);

module.exports = { REMOVED_TRACKS, isRemovedTrack };
