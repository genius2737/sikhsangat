// Every word the Save my progress online screen shows, in plain English for beginners. The few Punjabi labels shown
// beside the English are in PA and marked needs-review until a Punjabi speaker has read them.

export const S = {
  title: 'Save my progress online',
  intro: 'Carry your Learn Harmonium and Learn Gurmukhi / Punjabi progress to a new phone. This is optional: the app works fully without an account, and your progress stays on this phone unless you sign in here.',
  notOn: 'Saving progress online is not switched on yet.',
  noServer: 'This app is not connected to a server, so progress can only be kept on this phone.',

  // privacy notice, shown before signing up
  privacyTitle: 'Before you start',
  privacy: [
    'We keep your username, your password (scrambled, so nobody can read it) and your learning progress: lessons done, scores and mistakes to practise in Learn Harmonium and Learn Gurmukhi / Punjabi.',
    'We never keep your Family Tree, your recordings, your settings or anything else on this phone.',
    'No emails are sent, so there is no email reset. Keep your recovery code safe instead.',
    'You can download everything we keep, or delete your account, here at any time.',
  ],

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
  justNow: 'just now',
};

// Punjabi shown next to some headings. needs-review: not yet checked by a Punjabi speaker.
export const PA_REVIEW = 'needs-review' as const;
export const PA = {
  title: 'ਮੇਰੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲੋ',
  signIn: 'ਸਾਈਨ ਇਨ ਕਰੋ',
  saveNow: 'ਹੁਣੇ ਸੰਭਾਲੋ',
};
