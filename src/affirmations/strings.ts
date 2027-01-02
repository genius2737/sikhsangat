// Every word Subliminal Affirmation shows, in plain English for beginners. Kept in one place so it is easy to check that the
// screens make no medical, therapeutic or guaranteed claims (src/affirmations/logic.test.mjs reads this file).
import type { Mode, ThemeId, Voice } from './logic';

export const THEME_TEXT: Record<ThemeId, { label: string; detail: string }> = {
  calm: { label: 'Calm', detail: 'Slow down and breathe' },
  confidence: { label: 'Confidence', detail: 'Trust yourself' },
  gratitude: { label: 'Gratitude', detail: 'Notice the good' },
  health: { label: 'Health', detail: 'Gentle daily care' },
  focus: { label: 'Focus', detail: 'One thing at a time' },
  sleep: { label: 'Sleep', detail: 'Wind down for the night' },
  courage: { label: 'Courage', detail: 'Keep your spirits high' },
};

export const MODE_TEXT: Record<Mode, { label: string; detail: string }> = {
  normal: { label: 'Normal', detail: 'The voice at the volume you choose.' },
  whisper: { label: 'Whisper', detail: 'The voice sits quietly under the background sound. It never goes below a level you can hear if you listen for it.' },
  silent: { label: 'Silent (Experimental)', detail: 'Each line flashes softly on screen while a very quiet voice reads the same line, over a low background: your background sound, or else a soft noise made by the app.' },
  still: { label: 'Completely silent', detail: 'Each line plays at a very high pitch that most adults do not hear. The bars show its voice. Children, young people, dogs and cats may hear it, pets often clearly. Keep the phone at least 1 metre from everyone, 2 metres at night, never under a pillow. Stop if anyone hears it or feels unwell. No study has shown that it helps.' },
};

export const VOICE_TEXT: Record<Voice, { label: string; detail: string }> = {
  off: { label: 'No voice', detail: 'Words on screen only.' },
  phone: { label: "Phone's voice", detail: 'Your phone reads each line aloud. Free, and works without internet.' },
  mine: { label: 'My own voice', detail: 'Lines you have recorded play in your voice. Lines without a recording use the phone\'s voice.' },
};

export const SCHEME_TEXT = { cream: 'Cream', marigold: 'Marigold', mint: 'Mint', dusk: 'Dusk', navy: 'Navy' } as const;

export const S = {
  title: 'Positive affirmations',
  subtitle: 'Chardi Kala',
  card: 'Short, kind words',
  notOn: 'Positive affirmations are not switched on yet.',
  intro: 'Pick a theme. Short, kind sentences show on screen one at a time. You can add a voice and a soft background sound if you like.',

  firstNoteTitle: 'Before you start',
  firstNote: 'Positive affirmations are for encouragement. It is not a replacement for professional help: if you are struggling, please talk to a doctor or someone you trust. Do not use it while driving.',
  firstNoteOk: 'I understand',
  startAfterNote: 'Tap “I understand” above to start.',

  themes: 'Themes',
  myLists: 'My lists',
  myListsDetail: 'Your own words, kept on this phone',
  lines: (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`,
  start: 'Start',
  open: 'See the words',
  openEdit: 'See and change', // with feat_affirm_edit: a ready list's words can be changed there
  editList: 'Change the words',
  soundAndLook: 'Sound and look',
  reminder: 'Daily reminder',

  play: 'Play', pause: 'Pause', next: 'Next line', previous: 'Previous line', stop: 'Stop',
  nowPlaying: "What's playing",
  playingLabel: 'Playing',
  showingNow: 'Showing now',
  allWords: 'All the words in this list',
  close: 'Close',
  paused: 'Paused',
  finished: 'Finished. Press play to start again.',
  sleptNote: 'The sleep timer stopped playing.',
  sleepLeft: (t: string) => `Stops in ${t}`,
  line: (i: number, n: number) => `Line ${i} of ${n}`,
  empty: 'This list has no lines yet. Add some first.',
  listGone: 'This list is not on this phone any more.',
  punjabiNote: 'Punjabi versions are being checked by a Punjabi speaker.',

  // settings
  speed: 'Speed', whilePlaying: 'While playing', slow: 'Slow', normal: 'Normal', quick: 'Quick',
  textSize: 'Text size', smaller: 'Smaller text', bigger: 'Bigger text',
  more: 'More', // the player's last group of controls (feat_affirm_layout): What's playing, Sound and look
  colours: 'Colours', darkMode: 'Dark mode', showPunjabi: 'Show Punjabi too',
  order: 'Order', inOrder: 'In order', shuffle: 'Shuffle', loop: 'Play again from the start (loop)',
  voice: 'Voice', whoseVoice: 'Whose voice', voiceVolume: 'Voice volume', bgSound: 'Background sound', bgVolume: 'Background volume',
  bgNone: 'None', bgChoose: 'Choose a sound', bgChange: 'Change', bgRemove: 'Remove',
  bgHelp: 'A music track from the Library, streamed from its own link while you play. Out of respect, Kirtan, Paath, Katha and Dhadi are never used as a background. Nothing is downloaded or stored.',
  bgOnlyMusic: 'Only music that is not Gurbani can be a background sound, and none matches yet. You can play positive affirmations without one.',
  bgNeedsLibrary: 'Background sounds come from the Library, which is not available in this version of the app.',
  bgSearch: 'Search the Library', bgSearchHint: 'Type a title or artist', bgPickerTitle: 'Choose a background sound',
  bgNoResults: 'Nothing found. Try other words.', bgOffline: 'Could not reach the Library. Check your internet.',
  mode: 'Mode', howSounds: 'How it sounds',
  silentSwitch: 'Show the Experimental Silent mode',
  silentLabel: 'Experimental: the voice is very quiet, so you may barely hear it, and its effects are not scientifically proven.',
  bars: 'The voice that is playing now, as moving bars',
  noiseBed: 'Soft noise (made by the app)',
  silentNoiseBed:'No background sound chosen: a soft noise made by the app plays under the quiet voice.',
  flashWarningTitle: 'Flashing words',
  flashWarning: 'In Silent mode the words flash on and off the screen (softly, never more than 3 times a second). If you or anyone watching has epilepsy or seizures, or is light-sensitive, do not use Silent mode. Stop at once if you feel unwell.',
  flashWarningOk: 'I understand',
  silentConfirm: 'Turn on',
  volumeDown: 'Quieter', volumeUp: 'Louder',
  volumeCap: 'Volumes are capped at a safe level.',
  sleepTimer: 'Sleep timer', sleepOff: 'Off', minutes: (m: number) => `${m} min`,
  keepAwake: 'Keep the screen on while playing',
  backgroundNote: 'Playing carries on with the screen off or the app in the background while a sound is playing. If you use only the phone\'s voice, some phones pause it in the background.',
  reminderOn: 'Remind me every day',
  reminderTime: 'Time',
  reminderBody: 'A moment for your affirmations.',
  reminderBlocked: 'Reminders are blocked for this app in your phone settings.',
  earlier: 'Earlier', later: 'Later',

  // lists
  newList: 'New list', newListHint: 'For example: Morning words', create: 'Create', needName: 'Type a name first.', needBg: 'Choose a background sound first.', needVoice: 'Choose a voice first.', needLines: 'Add a line to this list to play it.',
  rename: 'Rename', save: 'Save', cancel: 'Cancel', delete: 'Delete list', deleteSure: 'Tap again to delete this list',
  addLine: 'Add a line', addLineHint: 'Write a short, kind sentence', add: 'Add',
  edit: 'Edit', remove: 'Remove', moveUp: 'Move up', moveDown: 'Move down',
  copyTheme: 'Copy into my lists', copied: 'Copied into My lists.',
  copyName: (theme: string) => `My ${theme.toLowerCase()} words`,
  playList: 'Play this list',
  tooLong: 'Keep each line short (140 letters or fewer).',
  noGurbani: 'Gurbani is read with respect in the Reader and is not looped here. Please write your own words instead.',
  emptyLine: 'Write something first.',

  // Send to TV (the TV app is separate: it gets a copy of the words only)
  sendToTv: 'Send to TV', tvCode: 'TV code', tvCodeHint: 'The 6 letters on the TV', tvSend: 'Send',
  tvAbout: 'Open the Sangat Saathi TV app and type the code it shows. This sends a copy of the words in this list (text only) to the TV. Changing the copy on the TV never changes this list, and the other way round. The copy is kept on our server for 30 days after you last send it; the TV can delete it any time in its Settings.',
  tvBadCode: 'Type the 6 letters and numbers shown on the TV.',
  tvOffline: 'Could not reach the server. Check your internet and try again.',
  tvSent: 'Sent. On the TV, press Refresh lists (yellow button).',
  tvReplaced: 'Sent again: the copy on the TV is updated. On the TV, press Refresh lists.',
  tvDropped: (n: number) => ` ${n} line${n === 1 ? ' was' : 's were'} left out because Gurbani is not used here.`,
  tvNoServer: 'Send to TV needs the app to be connected to its server.',

  // recording
  record: 'Record my voice', recordAgain: 'Record again', recording: 'Recording… tap to stop', listen: 'Listen', deleteRecording: 'Delete recording',
  recorded: 'Recorded', micDenied: 'The app needs the microphone to record your voice. You can allow it in your phone settings.',
  recordWeb: 'Recording your voice works in the phone app.',
  recordHelp: 'Your recording stays in this app on this phone. It is never uploaded.',
};
