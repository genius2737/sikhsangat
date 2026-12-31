// Every word the Save my progress online screen shows, in plain English for beginners. The few Punjabi labels shown
// beside the English are in PA and marked needs-review until a Punjabi speaker has read them.

export const S = {
  title: 'Save my progress online',
  intro: 'Carry your Learn Harmonium and Learn Gurmukhi / Punjabi progress to a new phone. This is optional: the app works fully without an account, and your progress stays on this phone unless you sign in here.',
  notOn: 'Saving progress online is not switched on yet.',
  // feat_sync_saved_simran: shown below the intro and in the privacy notice while the switch is on (English only)
  introSavedSimran: 'Your Saved items and your Simran counts for each day are kept in the account too, so they follow you to a new phone.',
  guestTitleMore: 'This phone already has progress, saved items or Simran counts',
  guestBodyMore: 'Add them to your account? The two are joined: the furthest step and the best score for each item are kept, saved items from both are kept, and Simran counted on this phone is added to the counts from your other phones. Until you add them, nothing is saved online and nothing on this phone changes.',
  tooBig: (what: string) => `Your ${what} could not be saved online this time: there are too many to keep in the account. Everything else was saved, and nothing on this phone changed.`,
  tooBigSaved: 'saved items',
  tooBigAnd: ' and ',
  tooBigSimran: 'Simran counts',
  privacySavedSimran: 'We also keep your Saved items (what you saved, your folders and their titles) and your Simran count for each day. Your settings and reading positions stay on this phone.',
  noServer: 'This app is not connected to a server, so progress can only be kept on this phone.',

  // privacy notice, shown before signing up
  privacyTitle: 'Before you start',
  privacy: [
    'We keep your username, your password (scrambled, so nobody can read it) and your learning progress: lessons done, scores and mistakes to practise in Learn Harmonium and Learn Gurmukhi / Punjabi. If you use the changeable affirmation lists, we also keep those lists and their lines (never your voice recordings).',
    'We never keep your Family Tree, your recordings, your settings or anything else on this phone.',
    'No emails are sent, so there is no email reset. Keep your recovery code safe instead.',
    'You can download everything we keep, or delete your account, here at any time.',
  ],

  // Sign in with Google and Apple (feat_social_login)
  continueWith: (name: string) => `Continue with ${name}`,
  socialNote: 'With Google or Apple, we receive and keep only an account number: not your name, email or photo. We keep it with your learning progress, and you can download or delete both here.',
  signedInWith: (name: string) => `Signed in with ${name}`,
  guestTitle: 'This phone already has learning progress',
  guestBody: 'Add it to your account? The two are joined: the furthest step and the best score for each item are kept. Until you add it, nothing is saved online and nothing on this phone changes.',
  guestAdd: 'Add this phone\u2019s progress',
  methodsTitle: 'Ways to sign in',
  methodPassword: 'Username and password',
  link: (name: string) => `Add Sign in with ${name}`,
  linkAsk: 'Type your password, then continue.',
  linked: (name: string) => `You can now sign in with ${name}.`,
  unlink: (name: string) => `Remove Sign in with ${name}`,
  unlinked: (name: string) => `Sign in with ${name} has been removed.`,
  deleteAskSocial: (name: string) => `Sign in with ${name} once more to delete your account. This cannot be undone.`,
  socialFailed: 'That sign-in did not work. Please try again.',

  // forms
  newAccount: 'Make an account',
  haveAccount: 'I already have an account',
  forgot: 'I forgot my password',
  username: 'Username or email',
  usernameHelp: '3 to 30 letters or numbers (dots, dashes and underscores are fine), or an email address. The email is only used as your name: we never write to it.',
  password: 'Password',
  passwordHelp: 'At least 8 characters. A short sentence you will remember works well.',
  passwordAgain: 'Password again',
  newPassword: 'New password',
  code: 'Recovery code',
  codeHelp: 'The code you saved when you made the account, like ABCD-EFGH-JKLM-NPQR.',
  show: 'Show password',
  hide: 'Hide password',
  showShort: 'Show',
  hideShort: 'Hide',
  sevaLabel: 'Seva and streak',
  sevaDetail: 'Your diya, points and the sangat board',
  sevaDiary: 'Your diya and your days', // with the private diary on there are no points and no board
  agree: 'I have read this',
  signUp: 'Make my account',
  signIn: 'Sign in',
  reset: 'Set my new password',
  back: 'Back',
  working: 'Please wait…',

  // checks (the server says the same)
  nameBad: 'Use 3 to 30 letters, numbers, dots, dashes or underscores, or an email address.',
  pwShort: 'Your password needs at least 8 characters.',
  pwLong: 'Your password can be at most 200 characters.',
  pwDiffer: 'The two passwords are not the same.',
  codeBad: 'A recovery code has 16 letters and numbers.',
  mustAgree: 'Please read the notice above first.',

  // the recovery code, shown once
  codeTitle: 'Your recovery code',
  codeOnce: 'Write this down or keep a photo of it somewhere safe. It is shown only this once. If you forget your password, this code is the only way back in.',
  codeCopy: 'Copy the code',
  codeCopied: 'Copied',
  codeSaved: 'I have saved my code',

  // signed in
  signedInAs: (name: string) => `Signed in as ${name}`,
  savedAt: (when: string) => `Last saved ${when}`,
  neverSaved: 'Not saved online yet.',
  whatSaved: (h: number, p: number) => `Saved online: ${h} harmonium lesson${h === 1 ? '' : 's'} passed, Learn Gurmukhi / Punjabi level ${p || 1}.`,
  saveNow: 'Save now',
  saved: 'Your progress is saved.',
  saving: 'Saving…',
  autoNote: 'While you are signed in, progress is also saved when you leave the app. If two phones differ, the furthest step and the best score for each item are kept.',
  download: 'Download my data',
  downloadHelp: 'A file with everything saved online for you.',
  signOut: 'Sign out on this phone',
  signOutHelp: 'Your progress stays on this phone.',
  deleteTitle: 'Delete my account',
  deleteHelp: 'Removes your account and everything saved online. Progress on this phone is not touched.',
  deleteAsk: 'Type your password to delete your account. This cannot be undone.',
  deleteYes: 'Delete everything',
  deleted: 'Your account and everything saved online have been deleted.',
  cancel: 'Cancel',

  // problems
  offline: 'Could not reach the server. Check your internet connection and try again.',
  expired: 'Your sign-in has run out. Please sign in again.',
  off: 'Saving progress online has been switched off. You can still download or delete your data.',
  failed: 'Something went wrong. Please try again.',
  shareError: 'The file could not be shared from this phone.',
  // The server's own lines, word for word as backend/accounts.js sends them, so that they are shown in the app language too (keyOfLine in ./logic.ts).
  taken: 'That username is taken. Please choose another one.',
  wrong: 'That username and password do not match.',
  wrongPw: 'That password is not right. Please try again.',
  wrongCode: 'That username and recovery code do not match.',
  locked: 'Too many wrong tries. Please wait 15 minutes and try again.',
  tooMany: 'Too many new accounts from this network. Please try again later.',
  signInFirst: 'Please sign in.',
  tooLarge: 'This progress is too large to save.',
  socialNew: 'Making new accounts this way is switched off.',
  socialUsed: 'That sign-in already belongs to another account.',
  socialHas: 'This account already has that sign-in.',
  socialOnly: 'This is your only way in. To remove it, delete the account.',
  justNow: 'just now',
};

// Punjabi shown next to some headings. needs-review: not yet checked by a Punjabi speaker.
export const PA_REVIEW = 'needs-review' as const;
export const PA = {
  signIn: 'ਸਾਈਨ ਇਨ ਕਰੋ',
  saveNow: 'ਹੁਣੇ ਸੰਭਾਲੋ',
};
