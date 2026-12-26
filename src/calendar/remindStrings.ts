// Every word of the calendar reminders screen (feat_reminders_fix), in English, Punjabi and Hindi.
// The Punjabi and Hindi lines are NOT yet checked by a native speaker (see notes/119-calendar-reminders-fix.md).
import type { Lang } from '@/onboarding/logic';

type W = {
  heading: string; intro: string; webNote: string; webPushNote: string; webPushAsk: string; webPushBlocked: string; webPushLater: string; webDaily: string; phoneNote: string; why: string;
  add: string; addForEvent: string; empty: string; loading: string;
  edit: string; remove: string; save: string; cancel: string; close: string;
  name: string; namePlaceholder: string; date: string; datePlaceholder: string; time: string; when: string;
  onTheDay: string; dayBefore: string; yearly: string; yearlyOn: string; yearlyOff: string; once: string;
  nextAt: (s: string) => string; noNext: string; paused: string;
  test: string; testSent: (web: boolean) => string; testTitle: string; testBody: string;
  missed: string; dismiss: string; search: string; noMatch: string;
  tomorrow: string; today: string; bodyTomorrow: (t: string) => string; bodyToday: (t: string) => string;
  errTitle: string; errDate: string; errPast: string; errFull: string; errSave: string;
  blocked: string; denied: string; unsupported: string; saved: string; deleted: string; confirmDelete: (t: string) => string;
  custom: string; fromCalendar: string; pickEvent: string;
  // The reminder switch of the welcome tour.
  setFor: (times: string) => string; notAllowed: string; noBrowser: string;
};

export const WORDS: Record<Lang, W> = {
  en: {
    heading: 'My reminders',
    intro: 'Choose a day from the calendar or your own date, the time, and whether to be reminded on the day or 1 day before.',
    webNote: 'This browser cannot get reminders while this page is closed, so they show only while it is open. On iPhone, add Sangat Saathi to the Home Screen first (Share, then Add to Home Screen). For reminders that always arrive, use the Sangat Saathi app on your phone.',
    webPushNote: 'Reminders reach this browser even when this page is closed, as long as the browser itself is running. The name and time of each reminder are kept on the Sangat Saathi server so it can send them.',
    webPushAsk: 'Reminders reach this browser even when this page is closed, once you allow notifications. You are asked when you add a reminder. The name and time of each reminder are then kept on the Sangat Saathi server so it can send them.',
    webPushBlocked: 'Notifications are blocked for this website, so reminders show here only while this page is open. Allow them in the browser’s settings for this website, and reminders come even when this page is closed.',
    webPushLater: 'Our server could not be reached just now, so for the moment reminders show only while this page is open.',
    webDaily: 'In a browser, a daily reminder at a fixed time shows only while Sangat Saathi is open in it. The Sangat Saathi app on your phone reminds you when it is closed too.',
    phoneNote: 'Reminders are saved on this phone and still arrive after you restart it.',
    why: 'To remind you, Sangat Saathi needs your permission to show notifications. It is used only for the reminders you set here. You can turn it off at any time.',
    add: 'Add a reminder', addForEvent: 'Remind me', empty: 'No reminders yet. Add one to be reminded of a gurpurab, sangrand, masya, puranmashi, panchami or your own date.',
    loading: 'Loading reminders', edit: 'Edit', remove: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close',
    name: 'Name', namePlaceholder: 'What is this reminder for?', date: 'Date', datePlaceholder: 'Year-month-day, for example 2027-03-14', time: 'Time', when: 'Remind me',
    onTheDay: 'On the day', dayBefore: '1 day before', yearly: 'Repeat every year', yearlyOn: 'Every year', yearlyOff: 'Once', once: 'Once',
    nextAt: (s) => `Next: ${s}`, noNext: 'No upcoming reminder', paused: 'Off',
    test: 'Send me a test reminder in 1 minute', testSent: (web) => (web ? 'Test set. Keep this page open: it will show in 1 minute.' : 'Test set. It will arrive in 1 minute, even with the app or this page closed.'),
    testTitle: 'Sangat Saathi', testBody: 'This is your test reminder. Reminders will look like this.',
    missed: 'Missed while this page was closed', dismiss: 'Dismiss', search: 'Search events', noMatch: 'No events match.',
    tomorrow: 'Tomorrow', today: 'Today', bodyTomorrow: (t) => `${t} is tomorrow.`, bodyToday: (t) => `${t} is today.`,
    errTitle: 'Please give the reminder a name.', errDate: 'That date is not right. Use year-month-day, for example 2027-03-14.', errPast: 'That time has already passed. Choose a later date or time.', errFull: 'You have the most reminders allowed (50). Delete one first.', errSave: 'The reminder could not be saved. Please try again.',
    blocked: 'Notifications are turned off for Sangat Saathi, so reminders cannot show. Turn them on in your phone or browser settings.', denied: 'You did not allow notifications, so reminders cannot show. You can allow them when you add the next reminder.', unsupported: 'This browser cannot show notifications. Reminders are listed here while this page is open.',
    saved: 'Reminder saved.', deleted: 'Reminder deleted.', confirmDelete: (t) => `Delete the reminder for ${t}?`,
    custom: 'My own date', fromCalendar: 'From the calendar', pickEvent: 'Choose an event',
    setFor: (s) => `Reminder set for ${s}`, notAllowed: 'You did not allow notifications, so no reminder is set. Switch it on again to be asked once more.', noBrowser: 'This browser cannot show notifications, so no reminder is set. Use the Sangat Saathi app on your phone.',
  },
  pa: {
    heading: 'ਮੇਰੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ',
    intro: 'ਕੈਲੰਡਰ ਵਿੱਚੋਂ ਕੋਈ ਦਿਨ ਜਾਂ ਆਪਣੀ ਤਾਰੀਖ਼ ਚੁਣੋ, ਸਮਾਂ ਚੁਣੋ, ਅਤੇ ਉਸੇ ਦਿਨ ਜਾਂ 1 ਦਿਨ ਪਹਿਲਾਂ ਯਾਦ ਕਰਵਾਉਣ ਲਈ ਕਹੋ।',
    webNote: 'ਇਹ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਯਾਦ-ਦਹਾਨੀਆਂ ਨਹੀਂ ਲੈ ਸਕਦਾ, ਇਸ ਲਈ ਇਹ ਸਿਰਫ਼ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਣ ਤੇ ਦਿਖਦੀਆਂ ਹਨ। iPhone ਤੇ ਪਹਿਲਾਂ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਹੋਮ ਸਕਰੀਨ ਤੇ ਜੋੜੋ (Share, ਫਿਰ Add to Home Screen)। ਹਮੇਸ਼ਾ ਮਿਲਣ ਵਾਲੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਲਈ ਆਪਣੇ ਫ਼ੋਨ ਤੇ ਸੰਗਤ ਸਾਥੀ ਐਪ ਵਰਤੋ।',
    webPushNote: 'ਇਹ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ-ਦਹਾਨੀਆਂ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਤੱਕ ਪਹੁੰਚਦੀਆਂ ਹਨ, ਜਦ ਤੱਕ ਬ੍ਰਾਊਜ਼ਰ ਆਪ ਚੱਲ ਰਿਹਾ ਹੋਵੇ। ਭੇਜਣ ਲਈ ਹਰ ਯਾਦ-ਦਹਾਨੀ ਦਾ ਨਾਂ ਅਤੇ ਸਮਾਂ ਸੰਗਤ ਸਾਥੀ ਸਰਵਰ ਤੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    webPushAsk: 'ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਦੇਣ ਤੋਂ ਬਾਅਦ, ਇਹ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ-ਦਹਾਨੀਆਂ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਤੱਕ ਪਹੁੰਚਦੀਆਂ ਹਨ। ਯਾਦ-ਦਹਾਨੀ ਜੋੜਨ ਵੇਲੇ ਤੁਹਾਡੇ ਤੋਂ ਇਜਾਜ਼ਤ ਮੰਗੀ ਜਾਂਦੀ ਹੈ। ਫਿਰ ਭੇਜਣ ਲਈ ਹਰ ਯਾਦ-ਦਹਾਨੀ ਦਾ ਨਾਂ ਅਤੇ ਸਮਾਂ ਸੰਗਤ ਸਾਥੀ ਸਰਵਰ ਤੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    webPushBlocked: 'ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਸੂਚਨਾਵਾਂ ਰੋਕੀਆਂ ਹੋਈਆਂ ਹਨ, ਇਸ ਲਈ ਯਾਦ-ਦਹਾਨੀਆਂ ਸਿਰਫ਼ ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਣ ਤੇ ਦਿਖਦੀਆਂ ਹਨ। ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ-ਦਹਾਨੀਆਂ ਆਉਣਗੀਆਂ।',
    webPushLater: 'ਇਸ ਵੇਲੇ ਸਾਡੇ ਸਰਵਰ ਤੱਕ ਪਹੁੰਚ ਨਹੀਂ ਹੋ ਸਕੀ, ਇਸ ਲਈ ਹਾਲੇ ਯਾਦ-ਦਹਾਨੀਆਂ ਸਿਰਫ਼ ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਣ ਤੇ ਦਿਖਦੀਆਂ ਹਨ।',
    webDaily: 'ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਤੈਅ ਸਮੇਂ ਦੀ ਰੋਜ਼ਾਨਾ ਯਾਦ-ਦਹਾਨੀ ਸਿਰਫ਼ ਉਦੋਂ ਦਿਖਦੀ ਹੈ ਜਦੋਂ ਉਸ ਵਿੱਚ ਸੰਗਤ ਸਾਥੀ ਖੁੱਲ੍ਹਾ ਹੋਵੇ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਸੰਗਤ ਸਾਥੀ ਐਪ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ ਕਰਵਾਉਂਦੀ ਹੈ।',
    phoneNote: 'ਯਾਦ-ਦਹਾਨੀਆਂ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸਾਂਭੀਆਂ ਜਾਂਦੀਆਂ ਹਨ ਅਤੇ ਫ਼ੋਨ ਮੁੜ ਚਾਲੂ ਕਰਨ ਤੋਂ ਬਾਅਦ ਵੀ ਆਉਂਦੀਆਂ ਹਨ।',
    why: 'ਯਾਦ ਕਰਵਾਉਣ ਲਈ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਸੂਚਨਾਵਾਂ ਦਿਖਾਉਣ ਦੀ ਇਜਾਜ਼ਤ ਚਾਹੀਦੀ ਹੈ। ਇਹ ਸਿਰਫ਼ ਤੁਹਾਡੀਆਂ ਇੱਥੇ ਬਣਾਈਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਲਈ ਵਰਤੀ ਜਾਂਦੀ ਹੈ। ਤੁਸੀਂ ਇਸਨੂੰ ਕਿਸੇ ਵੀ ਸਮੇਂ ਬੰਦ ਕਰ ਸਕਦੇ ਹੋ।',
    add: 'ਯਾਦ-ਦਹਾਨੀ ਜੋੜੋ', addForEvent: 'ਮੈਨੂੰ ਯਾਦ ਕਰਵਾਓ', empty: 'ਹਾਲੇ ਕੋਈ ਯਾਦ-ਦਹਾਨੀ ਨਹੀਂ। ਗੁਰਪੁਰਬ, ਸੰਗਰਾਂਦ, ਮੱਸਿਆ, ਪੂਰਨਮਾਸ਼ੀ, ਪੰਚਮੀ ਜਾਂ ਆਪਣੀ ਤਾਰੀਖ਼ ਲਈ ਇੱਕ ਜੋੜੋ।',
    loading: 'ਯਾਦ-ਦਹਾਨੀਆਂ ਖੁੱਲ੍ਹ ਰਹੀਆਂ ਹਨ', edit: 'ਬਦਲੋ', remove: 'ਮਿਟਾਓ', save: 'ਸਾਂਭੋ', cancel: 'ਰੱਦ ਕਰੋ', close: 'ਬੰਦ ਕਰੋ',
    name: 'ਨਾਮ', namePlaceholder: 'ਇਹ ਯਾਦ-ਦਹਾਨੀ ਕਿਸ ਲਈ ਹੈ?', date: 'ਤਾਰੀਖ਼', datePlaceholder: 'ਸਾਲ-ਮਹੀਨਾ-ਦਿਨ, ਜਿਵੇਂ 2027-03-14', time: 'ਸਮਾਂ', when: 'ਯਾਦ ਕਰਵਾਓ',
    onTheDay: 'ਉਸੇ ਦਿਨ', dayBefore: '1 ਦਿਨ ਪਹਿਲਾਂ', yearly: 'ਹਰ ਸਾਲ ਦੁਹਰਾਓ', yearlyOn: 'ਹਰ ਸਾਲ', yearlyOff: 'ਇੱਕ ਵਾਰ', once: 'ਇੱਕ ਵਾਰ',
    nextAt: (s) => `ਅਗਲੀ: ${s}`, noNext: 'ਕੋਈ ਅਗਲੀ ਯਾਦ-ਦਹਾਨੀ ਨਹੀਂ', paused: 'ਬੰਦ',
    test: 'ਮੈਨੂੰ 1 ਮਿੰਟ ਵਿੱਚ ਇੱਕ ਪਰਖ ਯਾਦ-ਦਹਾਨੀ ਭੇਜੋ', testSent: (web) => (web ? 'ਪਰਖ ਲੱਗ ਗਈ ਹੈ। ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਰੱਖੋ: 1 ਮਿੰਟ ਵਿੱਚ ਦਿਖੇਗੀ।' : 'ਪਰਖ ਲੱਗ ਗਈ ਹੈ। ਇਹ 1 ਮਿੰਟ ਵਿੱਚ ਆਵੇਗੀ, ਐਪ ਜਾਂ ਇਹ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਵੀ।'),
    testTitle: 'ਸੰਗਤ ਸਾਥੀ', testBody: 'ਇਹ ਤੁਹਾਡੀ ਪਰਖ ਯਾਦ-ਦਹਾਨੀ ਹੈ। ਯਾਦ-ਦਹਾਨੀਆਂ ਇਸ ਤਰ੍ਹਾਂ ਦਿਖਣਗੀਆਂ।',
    missed: 'ਇਹ ਪੰਨਾ ਬੰਦ ਹੋਣ ਵੇਲੇ ਖੁੰਝ ਗਈਆਂ', dismiss: 'ਹਟਾਓ', search: 'ਸਮਾਗਮ ਲੱਭੋ', noMatch: 'ਕੋਈ ਸਮਾਗਮ ਨਹੀਂ ਮਿਲਿਆ।',
    tomorrow: 'ਕੱਲ੍ਹ', today: 'ਅੱਜ', bodyTomorrow: (t) => `${t} ਕੱਲ੍ਹ ਹੈ।`, bodyToday: (t) => `${t} ਅੱਜ ਹੈ।`,
    errTitle: 'ਕਿਰਪਾ ਕਰਕੇ ਯਾਦ-ਦਹਾਨੀ ਦਾ ਨਾਮ ਲਿਖੋ।', errDate: 'ਇਹ ਤਾਰੀਖ਼ ਠੀਕ ਨਹੀਂ। ਸਾਲ-ਮਹੀਨਾ-ਦਿਨ ਲਿਖੋ, ਜਿਵੇਂ 2027-03-14।', errPast: 'ਇਹ ਸਮਾਂ ਲੰਘ ਚੁੱਕਾ ਹੈ। ਅਗਲੀ ਤਾਰੀਖ਼ ਜਾਂ ਸਮਾਂ ਚੁਣੋ।', errFull: 'ਤੁਹਾਡੇ ਕੋਲ ਵੱਧ ਤੋਂ ਵੱਧ (50) ਯਾਦ-ਦਹਾਨੀਆਂ ਹਨ। ਪਹਿਲਾਂ ਇੱਕ ਮਿਟਾਓ।', errSave: 'ਯਾਦ-ਦਹਾਨੀ ਸਾਂਭੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    blocked: 'ਸੰਗਤ ਸਾਥੀ ਲਈ ਸੂਚਨਾਵਾਂ ਬੰਦ ਹਨ, ਇਸ ਲਈ ਯਾਦ-ਦਹਾਨੀਆਂ ਨਹੀਂ ਦਿਖ ਸਕਦੀਆਂ। ਆਪਣੇ ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਹਨਾਂ ਨੂੰ ਚਾਲੂ ਕਰੋ।', denied: 'ਤੁਸੀਂ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ, ਇਸ ਲਈ ਯਾਦ-ਦਹਾਨੀਆਂ ਨਹੀਂ ਦਿਖ ਸਕਦੀਆਂ। ਅਗਲੀ ਯਾਦ-ਦਹਾਨੀ ਜੋੜਨ ਵੇਲੇ ਤੁਸੀਂ ਇਜਾਜ਼ਤ ਦੇ ਸਕਦੇ ਹੋ।', unsupported: 'ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਸੂਚਨਾਵਾਂ ਨਹੀਂ ਦਿਖਾ ਸਕਦਾ। ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਣ ਤੇ ਯਾਦ-ਦਹਾਨੀਆਂ ਇੱਥੇ ਸੂਚੀ ਵਿੱਚ ਦਿਖਣਗੀਆਂ।',
    saved: 'ਯਾਦ-ਦਹਾਨੀ ਸਾਂਭ ਲਈ ਗਈ।', deleted: 'ਯਾਦ-ਦਹਾਨੀ ਮਿਟਾ ਦਿੱਤੀ ਗਈ।', confirmDelete: (t) => `${t} ਦੀ ਯਾਦ-ਦਹਾਨੀ ਮਿਟਾਉਣੀ ਹੈ?`,
    custom: 'ਮੇਰੀ ਆਪਣੀ ਤਾਰੀਖ਼', fromCalendar: 'ਕੈਲੰਡਰ ਵਿੱਚੋਂ', pickEvent: 'ਸਮਾਗਮ ਚੁਣੋ',
    setFor: (s) => `ਯਾਦ-ਦਹਾਨੀ ਲੱਗ ਗਈ ਹੈ: ${s}`, notAllowed: 'ਤੁਸੀਂ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ, ਇਸ ਲਈ ਕੋਈ ਯਾਦ-ਦਹਾਨੀ ਨਹੀਂ ਲੱਗੀ। ਦੁਬਾਰਾ ਪੁੱਛਣ ਲਈ ਇਸਨੂੰ ਮੁੜ ਚਾਲੂ ਕਰੋ।', noBrowser: 'ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਸੂਚਨਾਵਾਂ ਨਹੀਂ ਦਿਖਾ ਸਕਦਾ, ਇਸ ਲਈ ਕੋਈ ਯਾਦ-ਦਹਾਨੀ ਨਹੀਂ ਲੱਗੀ। ਆਪਣੇ ਫ਼ੋਨ ਤੇ ਸੰਗਤ ਸਾਥੀ ਐਪ ਵਰਤੋ।',
  },
  hi: {
    heading: 'मेरे रिमाइंडर',
    intro: 'कैलेंडर से कोई दिन या अपनी तारीख़ चुनें, समय चुनें, और उसी दिन या 1 दिन पहले याद दिलाने के लिए कहें।',
    webNote: 'यह पेज बंद होने पर यह ब्राउज़र रिमाइंडर नहीं ले सकता, इसलिए वे केवल पेज खुला होने पर दिखते हैं। iPhone पर पहले संगत साथी को होम स्क्रीन पर जोड़ें (Share, फिर Add to Home Screen)। हमेशा मिलने वाले रिमाइंडर के लिए अपने फ़ोन पर संगत साथी ऐप इस्तेमाल करें।',
    webPushNote: 'यह पेज बंद होने पर भी रिमाइंडर इस ब्राउज़र तक पहुँचते हैं, जब तक ब्राउज़र खुद चल रहा हो। भेजने के लिए हर रिमाइंडर का नाम और समय संगत साथी सर्वर पर रखा जाता है।',
    webPushAsk: 'सूचनाओं की अनुमति देने के बाद, यह पेज बंद होने पर भी रिमाइंडर इस ब्राउज़र तक पहुँचते हैं। रिमाइंडर जोड़ते समय आपसे अनुमति माँगी जाती है। फिर भेजने के लिए हर रिमाइंडर का नाम और समय संगत साथी सर्वर पर रखा जाता है।',
    webPushBlocked: 'इस वेबसाइट के लिए सूचनाएँ रोकी हुई हैं, इसलिए रिमाइंडर केवल यह पेज खुला होने पर दिखते हैं। ब्राउज़र की सेटिंग में इस वेबसाइट के लिए अनुमति दें, फिर पेज बंद होने पर भी रिमाइंडर आएँगे।',
    webPushLater: 'अभी हमारे सर्वर तक पहुँच नहीं हो सकी, इसलिए फ़िलहाल रिमाइंडर केवल यह पेज खुला होने पर दिखते हैं।',
    webDaily: 'ब्राउज़र में तय समय का रोज़ का रिमाइंडर केवल तब दिखता है जब उसमें संगत साथी खुला हो। आपके फ़ोन का संगत साथी ऐप बंद होने पर भी याद दिलाता है।',
    phoneNote: 'रिमाइंडर इस फ़ोन में सहेजे जाते हैं और फ़ोन दोबारा चालू करने के बाद भी आते हैं।',
    why: 'याद दिलाने के लिए संगत साथी को सूचनाएँ दिखाने की अनुमति चाहिए। इसका उपयोग केवल यहाँ बनाए आपके रिमाइंडर के लिए होता है। आप इसे कभी भी बंद कर सकते हैं।',
    add: 'रिमाइंडर जोड़ें', addForEvent: 'मुझे याद दिलाएँ', empty: 'अभी कोई रिमाइंडर नहीं। गुरपुरब, संग्रांद, मस्या, पूर्णमासी, पंचमी या अपनी तारीख़ के लिए एक जोड़ें।',
    loading: 'रिमाइंडर खुल रहे हैं', edit: 'बदलें', remove: 'मिटाएँ', save: 'सहेजें', cancel: 'रद्द करें', close: 'बंद करें',
    name: 'नाम', namePlaceholder: 'यह रिमाइंडर किसके लिए है?', date: 'तारीख़', datePlaceholder: 'साल-महीना-दिन, जैसे 2027-03-14', time: 'समय', when: 'याद दिलाएँ',
    onTheDay: 'उसी दिन', dayBefore: '1 दिन पहले', yearly: 'हर साल दोहराएँ', yearlyOn: 'हर साल', yearlyOff: 'एक बार', once: 'एक बार',
    nextAt: (s) => `अगला: ${s}`, noNext: 'कोई अगला रिमाइंडर नहीं', paused: 'बंद',
    test: 'मुझे 1 मिनट में एक जाँच रिमाइंडर भेजें', testSent: (web) => (web ? 'जाँच लग गई है। यह पेज खुला रखें: 1 मिनट में दिखेगा।' : 'जाँच लग गई है। यह 1 मिनट में आएगा, ऐप या यह पेज बंद होने पर भी।'),
    testTitle: 'संगत साथी', testBody: 'यह आपका जाँच रिमाइंडर है। रिमाइंडर ऐसे दिखेंगे।',
    missed: 'पेज बंद होने के दौरान छूट गए', dismiss: 'हटाएँ', search: 'आयोजन खोजें', noMatch: 'कोई आयोजन नहीं मिला।',
    tomorrow: 'कल', today: 'आज', bodyTomorrow: (t) => `${t} कल है।`, bodyToday: (t) => `${t} आज है।`,
    errTitle: 'कृपया रिमाइंडर का नाम लिखें।', errDate: 'यह तारीख़ सही नहीं है। साल-महीना-दिन लिखें, जैसे 2027-03-14।', errPast: 'यह समय बीत चुका है। आगे की तारीख़ या समय चुनें।', errFull: 'आपके पास अधिकतम (50) रिमाइंडर हैं। पहले एक मिटाएँ।', errSave: 'रिमाइंडर सहेजा नहीं जा सका। कृपया फिर कोशिश करें।',
    blocked: 'संगत साथी के लिए सूचनाएँ बंद हैं, इसलिए रिमाइंडर नहीं दिख सकते। अपने फ़ोन या ब्राउज़र की सेटिंग में इन्हें चालू करें।', denied: 'आपने सूचनाओं की अनुमति नहीं दी, इसलिए रिमाइंडर नहीं दिख सकते। अगला रिमाइंडर जोड़ते समय आप अनुमति दे सकते हैं।', unsupported: 'यह ब्राउज़र सूचनाएँ नहीं दिखा सकता। पेज खुला होने पर रिमाइंडर यहाँ सूची में दिखेंगे।',
    saved: 'रिमाइंडर सहेज लिया गया।', deleted: 'रिमाइंडर मिटा दिया गया।', confirmDelete: (t) => `${t} का रिमाइंडर मिटाना है?`,
    custom: 'मेरी अपनी तारीख़', fromCalendar: 'कैलेंडर से', pickEvent: 'आयोजन चुनें',
    setFor: (s) => `रिमाइंडर लग गया है: ${s}`, notAllowed: 'आपने सूचनाओं की अनुमति नहीं दी, इसलिए कोई रिमाइंडर नहीं लगा। दोबारा पूछे जाने के लिए इसे फिर चालू करें।', noBrowser: 'यह ब्राउज़र सूचनाएँ नहीं दिखा सकता, इसलिए कोई रिमाइंडर नहीं लगा। अपने फ़ोन पर संगत साथी ऐप इस्तेमाल करें।',
  },
};

export const reminderWords = (lang: Lang): W => WORDS[lang] ?? WORDS.en;
