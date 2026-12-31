// Gurbani alarm (feat_kirtan_alarm, job 132): its words in Punjabi (Gurmukhi) and Hindi. The English sentence is the key
// and stays in the code, so the alarm reads as before in English, and while feat_chrome_i18n is off.
// EVERY Punjabi and Hindi entry below is a NEW DRAFT that has NOT been read by a native speaker. The same drafts, with
// where each one shows, are in docs/NATIVE-CHECK-ALARM.csv for that check. Labels only: no Gurbani is written here.
import type { Lang } from '@/onboarding/logic';

export const NEEDS_REVIEW = true;

const D: Record<string, { pa: string; hi: string }> = {
  // Settings > Gurbani alarm
  'Gurbani alarm': { pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ', hi: 'गुरबाणी अलार्म' },
  'Alarm at {time}': { pa: 'ਅਲਾਰਮ {time} ਵਜੇ', hi: 'अलार्म {time} बजे' },
  'Alarm at {time} (off)': { pa: 'ਅਲਾਰਮ {time} ਵਜੇ (ਬੰਦ)', hi: 'अलार्म {time} बजे (बंद)' },
  'Days': { pa: 'ਦਿਨ', hi: 'दिन' },
  'Kirtan': { pa: 'ਕੀਰਤਨ', hi: 'कीर्तन' },
  'Choose a kirtan': { pa: 'ਕੀਰਤਨ ਚੁਣੋ', hi: 'कीर्तन चुनें' },
  'Search kirtan or radio': { pa: 'ਕੀਰਤਨ ਜਾਂ ਰੇਡੀਓ ਲੱਭੋ', hi: 'कीर्तन या रेडियो खोजें' },
  'No kirtan is loaded yet. Check your internet and open Settings again.': { pa: 'ਅਜੇ ਕੋਈ ਕੀਰਤਨ ਨਹੀਂ ਆਇਆ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਸੈਟਿੰਗਾਂ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।', hi: 'अभी कोई कीर्तन नहीं आया। अपना इंटरनेट देखें और सेटिंग्स फिर से खोलें।' },
  'Nothing matches your search.': { pa: 'ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', hi: 'आपकी खोज से कुछ नहीं मिला।' },
  'Use {title}': { pa: 'ਇਹ ਵਰਤੋ: {title}', hi: 'यह चुनें: {title}' },
  'Snooze': { pa: 'ਸਨੂਜ਼', hi: 'स्नूज़' },
  '{n} min': { pa: '{n} ਮਿੰਟ', hi: '{n} मिनट' },
  'Test the alarm': { pa: 'ਅਲਾਰਮ ਪਰਖੋ', hi: 'अलार्म जाँचें' },
  'Turn alarm off': { pa: 'ਅਲਾਰਮ ਬੰਦ ਕਰੋ', hi: 'अलार्म बंद करें' },
  'Choose a kirtan first.': { pa: 'ਪਹਿਲਾਂ ਕੋਈ ਕੀਰਤਨ ਚੁਣੋ।', hi: 'पहले कोई कीर्तन चुनें।' },
  'Choose at least one day.': { pa: 'ਘੱਟੋ-ਘੱਟ ਇੱਕ ਦਿਨ ਚੁਣੋ।', hi: 'कम से कम एक दिन चुनें।' },
  'Test sent': { pa: 'ਪਰਖ ਭੇਜੀ ਗਈ', hi: 'जाँच भेजी गई' },
  'The alarm notification arrives in about 5 seconds. Tap it to start the kirtan.': { pa: 'ਅਲਾਰਮ ਦੀ ਸੂਚਨਾ ਲਗਭਗ 5 ਸਕਿੰਟਾਂ ਵਿੱਚ ਆਵੇਗੀ। ਕੀਰਤਨ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਇਸ ਨੂੰ ਛੂਹੋ।', hi: 'अलार्म की सूचना लगभग 5 सेकंड में आएगी। कीर्तन शुरू करने के लिए इसे छुएँ।' },
  'Notifications are off': { pa: 'ਸੂਚਨਾਵਾਂ ਬੰਦ ਹਨ', hi: 'सूचनाएँ बंद हैं' },
  'The Gurbani alarm works in the Sangat Saathi app on your phone. A web page cannot wake you while it is closed.': { pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਸੰਗਤ ਸਾਥੀ ਐਪ ਵਿੱਚ ਕੰਮ ਕਰਦਾ ਹੈ। ਵੈੱਬ ਪੰਨਾ ਬੰਦ ਹੋਵੇ ਤਾਂ ਤੁਹਾਨੂੰ ਨਹੀਂ ਜਗਾ ਸਕਦਾ।', hi: 'गुरबाणी अलार्म आपके फ़ोन के संगत साथी ऐप में काम करता है। वेब पेज बंद हो तो आपको नहीं जगा सकता।' },
  // the summary line (src/alarm/logic.ts alarmSummary)
  'Off': { pa: 'ਬੰਦ', hi: 'बंद' },
  'Every day': { pa: 'ਹਰ ਰੋਜ਼', hi: 'हर दिन' },
  'No days chosen': { pa: 'ਕੋਈ ਦਿਨ ਨਹੀਂ ਚੁਣਿਆ', hi: 'कोई दिन नहीं चुना' },
  'Mon': { pa: 'ਸੋਮ', hi: 'सोम' }, 'Tue': { pa: 'ਮੰਗਲ', hi: 'मंगल' }, 'Wed': { pa: 'ਬੁੱਧ', hi: 'बुध' }, 'Thu': { pa: 'ਵੀਰ', hi: 'गुरु' },
  'Fri': { pa: 'ਸ਼ੁੱਕਰ', hi: 'शुक्र' }, 'Sat': { pa: 'ਸ਼ਨੀ', hi: 'शनि' }, 'Sun': { pa: 'ਐਤ', hi: 'रवि' },
  'Monday': { pa: 'ਸੋਮਵਾਰ', hi: 'सोमवार' }, 'Tuesday': { pa: 'ਮੰਗਲਵਾਰ', hi: 'मंगलवार' }, 'Wednesday': { pa: 'ਬੁੱਧਵਾਰ', hi: 'बुधवार' },
  'Thursday': { pa: 'ਵੀਰਵਾਰ', hi: 'गुरुवार' }, 'Friday': { pa: 'ਸ਼ੁੱਕਰਵਾਰ', hi: 'शुक्रवार' }, 'Saturday': { pa: 'ਸ਼ਨਿੱਚਰਵਾਰ', hi: 'शनिवार' },
  'Sunday': { pa: 'ਐਤਵਾਰ', hi: 'रविवार' },
  // the four plain words about a phone's limits (src/alarm/logic.ts LIMITS)
  "This is a notification alarm, not the phone's own clock alarm. It cannot ring through silent mode or Do Not Disturb unless you allow Sangat Saathi in those settings.": {
    pa: 'ਇਹ ਸੂਚਨਾ ਵਾਲਾ ਅਲਾਰਮ ਹੈ, ਫ਼ੋਨ ਦੀ ਆਪਣੀ ਘੜੀ ਦਾ ਅਲਾਰਮ ਨਹੀਂ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਹਨਾਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੰਦੇ, ਇਹ ਸਾਈਲੈਂਟ ਮੋਡ ਜਾਂ ਡੂ ਨਾਟ ਡਿਸਟਰਬ ਵਿੱਚ ਨਹੀਂ ਵੱਜ ਸਕਦਾ।',
    hi: 'यह सूचना वाला अलार्म है, फ़ोन की अपनी घड़ी का अलार्म नहीं। जब तक आप उन सेटिंग्स में संगत साथी को अनुमति नहीं देते, यह साइलेंट मोड या डू नॉट डिस्टर्ब में नहीं बज सकता।',
  },
  'Battery saver or "optimised battery" can delay or stop it. Keep this app out of battery restrictions for the alarm to be on time.': {
    pa: 'ਬੈਟਰੀ ਸੇਵਰ ਜਾਂ "ਬੈਟਰੀ ਅਨੁਕੂਲਨ" ਇਸ ਨੂੰ ਦੇਰ ਨਾਲ ਚਲਾ ਸਕਦਾ ਹੈ ਜਾਂ ਰੋਕ ਸਕਦਾ ਹੈ। ਅਲਾਰਮ ਸਮੇਂ ਸਿਰ ਵੱਜੇ, ਇਸ ਲਈ ਇਸ ਐਪ ਨੂੰ ਬੈਟਰੀ ਦੀਆਂ ਪਾਬੰਦੀਆਂ ਤੋਂ ਬਾਹਰ ਰੱਖੋ।',
    hi: 'बैटरी सेवर या "बैटरी ऑप्टिमाइज़ेशन" इसे देर से चला सकता है या रोक सकता है। अलार्म समय पर बजे, इसके लिए इस ऐप को बैटरी की पाबंदियों से बाहर रखें।',
  },
  "The kirtan plays from the internet when you open the alarm. If you are offline it will not play, so keep your phone's own alarm as a back-up.": {
    pa: 'ਅਲਾਰਮ ਖੋਲ੍ਹਣ ਤੇ ਕੀਰਤਨ ਇੰਟਰਨੈੱਟ ਤੋਂ ਚੱਲਦਾ ਹੈ। ਇੰਟਰਨੈੱਟ ਨਾ ਹੋਵੇ ਤਾਂ ਇਹ ਨਹੀਂ ਚੱਲੇਗਾ, ਇਸ ਲਈ ਫ਼ੋਨ ਦਾ ਆਪਣਾ ਅਲਾਰਮ ਵੀ ਲਗਾ ਕੇ ਰੱਖੋ।',
    hi: 'अलार्म खोलने पर कीर्तन इंटरनेट से चलता है। इंटरनेट न हो तो यह नहीं चलेगा, इसलिए फ़ोन का अपना अलार्म भी लगाकर रखें।',
  },
  'The kirtan starts after you tap the alarm notification, not by itself while the phone sleeps.': {
    pa: 'ਕੀਰਤਨ ਅਲਾਰਮ ਦੀ ਸੂਚਨਾ ਛੂਹਣ ਤੋਂ ਬਾਅਦ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ, ਫ਼ੋਨ ਦੇ ਸੁੱਤੇ ਹੋਏ ਆਪਣੇ-ਆਪ ਨਹੀਂ।',
    hi: 'कीर्तन अलार्म की सूचना छूने के बाद शुरू होता है, फ़ोन के सोते समय अपने-आप नहीं।',
  },
  // the alarm screen (app/alarm.tsx) and the notification
  'This feature is not switched on.': { pa: 'ਇਹ ਸਹੂਲਤ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'यह सुविधा चालू नहीं है।' },
  'This kirtan is no longer in the list. Choose another in Settings.': { pa: 'ਇਹ ਕੀਰਤਨ ਹੁਣ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ ਹੈ। ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਕੋਈ ਹੋਰ ਚੁਣੋ।', hi: 'यह कीर्तन अब सूची में नहीं है। सेटिंग्स में कोई और चुनें।' },
  "You are offline, so the kirtan cannot start. Use your phone's own alarm as a back-up.": { pa: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਕੀਰਤਨ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋ ਸਕਦਾ। ਫ਼ੋਨ ਦਾ ਆਪਣਾ ਅਲਾਰਮ ਵੀ ਲਗਾ ਕੇ ਰੱਖੋ।', hi: 'इंटरनेट नहीं है, इसलिए कीर्तन शुरू नहीं हो सकता। फ़ोन का अपना अलार्म भी लगाकर रखें।' },
  'It would not play. Check your internet, then tap Play.': { pa: 'ਇਹ ਨਹੀਂ ਚੱਲਿਆ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ, ਫਿਰ ਚਲਾਓ ਛੂਹੋ।', hi: 'यह नहीं चला। अपना इंटरनेट देखें, फिर चलाएँ छुएँ।' },
  'Starting…': { pa: 'ਸ਼ੁਰੂ ਹੋ ਰਿਹਾ ਹੈ…', hi: 'शुरू हो रहा है…' },
  'Looking for your kirtan…': { pa: 'ਤੁਹਾਡਾ ਕੀਰਤਨ ਲੱਭ ਰਹੇ ਹਾਂ…', hi: 'आपका कीर्तन ढूँढ रहे हैं…' },
  'Snoozed for {n} minutes.': { pa: '{n} ਮਿੰਟ ਲਈ ਸਨੂਜ਼ ਕੀਤਾ।', hi: '{n} मिनट के लिए स्नूज़ किया।' },
  'Snooze needs notifications turned on.': { pa: 'ਸਨੂਜ਼ ਲਈ ਸੂਚਨਾਵਾਂ ਚਾਲੂ ਹੋਣੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ।', hi: 'स्नूज़ के लिए सूचनाएँ चालू होनी चाहिए।' },
  'Play': { pa: 'ਚਲਾਓ', hi: 'चलाएँ' },
  'Snooze {n} minutes': { pa: '{n} ਮਿੰਟ ਸਨੂਜ਼', hi: '{n} मिनट स्नूज़' },
  'Stop': { pa: 'ਰੋਕੋ', hi: 'रोकें' },
  '{title}. Tap to start.': { pa: '{title}। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਛੂਹੋ।', hi: '{title}। शुरू करने के लिए छुएँ।' },
  // The alarm and the Amritvela routine (feat_amritvela_routine): Settings, the alarm screen and the notification
  'Open my Amritvela routine': { pa: 'ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੋਲ੍ਹੋ', hi: 'मेरा अमृत वेले का नियम खोलें' },
  'Change my Amritvela routine': { pa: 'ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਬਦਲੋ', hi: 'मेरा अमृत वेले का नियम बदलें' },
  'Tapping the alarm starts the kirtan, with a button to your Amritvela routine.': { pa: 'ਅਲਾਰਮ ਛੂਹਣ ਨਾਲ ਕੀਰਤਨ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ, ਨਾਲ ਤੁਹਾਡੇ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦੇ ਨੇਮ ਦਾ ਬਟਨ ਹੁੰਦਾ ਹੈ।', hi: 'अलार्म छूने पर कीर्तन शुरू होता है, साथ में आपके अमृत वेले के नियम का बटन होता है।' },
  'Tapping the alarm opens your Amritvela routine. A kirtan is optional.': { pa: 'ਅਲਾਰਮ ਛੂਹਣ ਨਾਲ ਤੁਹਾਡਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਕੀਰਤਨ ਚੁਣਨਾ ਜ਼ਰੂਰੀ ਨਹੀਂ।', hi: 'अलार्म छूने पर आपका अमृत वेले का नियम खुलता है। कीर्तन चुनना ज़रूरी नहीं।' },
  'Wake with no kirtan': { pa: 'ਬਿਨਾਂ ਕੀਰਤਨ ਦੇ ਜਗਾਓ', hi: 'बिना कीर्तन के जगाएँ' },
  'Choose a kirtan, or switch on "Open my Amritvela routine".': { pa: 'ਕੋਈ ਕੀਰਤਨ ਚੁਣੋ, ਜਾਂ "ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੋਲ੍ਹੋ" ਚਾਲੂ ਕਰੋ।', hi: 'कोई कीर्तन चुनें, या "मेरा अमृत वेले का नियम खोलें" चालू करें।' },
  'The alarm is off: choose a kirtan to switch it on again.': { pa: 'ਅਲਾਰਮ ਬੰਦ ਹੈ: ਇਸ ਨੂੰ ਮੁੜ ਚਾਲੂ ਕਰਨ ਲਈ ਕੋਈ ਕੀਰਤਨ ਚੁਣੋ।', hi: 'अलार्म बंद है: इसे फिर से चालू करने के लिए कोई कीर्तन चुनें।' },
  'The alarm notification arrives in about 5 seconds. Tap it to open your Amritvela routine.': { pa: 'ਅਲਾਰਮ ਦੀ ਸੂਚਨਾ ਲਗਭਗ 5 ਸਕਿੰਟਾਂ ਵਿੱਚ ਆਵੇਗੀ। ਆਪਣਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੋਲ੍ਹਣ ਲਈ ਇਸ ਨੂੰ ਛੂਹੋ।', hi: 'अलार्म की सूचना लगभग 5 सेकंड में आएगी। अपना अमृत वेले का नियम खोलने के लिए इसे छुएँ।' },
  'then your Amritvela routine': { pa: 'ਫਿਰ ਤੁਹਾਡਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ', hi: 'फिर आपका अमृत वेले का नियम' },
  'Wake up to kirtan or your Amritvela routine': { pa: 'ਕੀਰਤਨ ਜਾਂ ਆਪਣੇ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦੇ ਨੇਮ ਨਾਲ ਜਾਗੋ', hi: 'कीर्तन या अपने अमृत वेले के नियम के साथ जागें' }, // the alarm's own line in the phone's notification settings
  'Your Amritvela Nitnem. Tap to start.': { pa: 'ਤੁਹਾਡਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨਿਤਨੇਮ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਛੂਹੋ।', hi: 'आपका अमृत वेले का नितनेम। शुरू करने के लिए छुएँ।' },
  'Opening your Amritvela routine…': { pa: 'ਤੁਹਾਡਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…', hi: 'आपका अमृत वेले का नियम खुल रहा है…' },
  'The Amritvela routine is not switched on in this app now. Choose a kirtan for the alarm in Settings.': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਹੁਣ ਇਸ ਐਪ ਵਿੱਚ ਚਾਲੂ ਨਹੀਂ ਹੈ। ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਅਲਾਰਮ ਲਈ ਕੋਈ ਕੀਰਤਨ ਚੁਣੋ।', hi: 'अमृत वेले का नियम अभी इस ऐप में चालू नहीं है। सेटिंग्स में अलार्म के लिए कोई कीर्तन चुनें।' },
  // An alarm that was switched off, one that may ring late, and the alarm screen opened with nothing to ring
  'The Gurbani alarm was turned off': { pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ ਬੰਦ ਹੋ ਗਿਆ', hi: 'गुरबाणी अलार्म बंद हो गया' },
  'Notifications are not allowed for Sangat Saathi, so the alarm could not ring and was switched off. Your time, days and kirtan are kept.': { pa: 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਅਲਾਰਮ ਵੱਜ ਨਹੀਂ ਸਕਦਾ ਸੀ ਅਤੇ ਬੰਦ ਕਰ ਦਿੱਤਾ ਗਿਆ। ਤੁਹਾਡਾ ਸਮਾਂ, ਦਿਨ ਅਤੇ ਕੀਰਤਨ ਸੰਭਾਲੇ ਹੋਏ ਹਨ।', hi: 'संगत साथी को सूचनाओं की अनुमति नहीं है, इसलिए अलार्म बज नहीं सकता था और बंद कर दिया गया। आपका समय, दिन और कीर्तन सुरक्षित हैं।' },
  'This alarm may ring late': { pa: 'ਇਹ ਅਲਾਰਮ ਦੇਰ ਨਾਲ ਵੱਜ ਸਕਦਾ ਹੈ', hi: 'यह अलार्म देर से बज सकता है' },
  "Your phone does not let Sangat Saathi ring at an exact minute. To allow it, open your phone's Settings, then Apps, then Special app access, then Alarms & reminders, choose Sangat Saathi and turn it on. The names can differ a little between phones. Until then, set your phone's own alarm too.": { pa: 'ਤੁਹਾਡਾ ਫ਼ੋਨ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਠੀਕ ਮਿੰਟ ਤੇ ਵੱਜਣ ਨਹੀਂ ਦਿੰਦਾ। ਇਜਾਜ਼ਤ ਦੇਣ ਲਈ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹੋ, ਫਿਰ Apps, ਫਿਰ Special app access, ਫਿਰ Alarms & reminders, ਸੰਗਤ ਸਾਥੀ ਚੁਣੋ ਅਤੇ ਚਾਲੂ ਕਰੋ। ਹਰ ਫ਼ੋਨ ਤੇ ਨਾਮ ਥੋੜ੍ਹੇ ਵੱਖਰੇ ਹੋ ਸਕਦੇ ਹਨ। ਉਦੋਂ ਤੱਕ ਫ਼ੋਨ ਦਾ ਆਪਣਾ ਅਲਾਰਮ ਵੀ ਲਗਾਓ।', hi: 'आपका फ़ोन संगत साथी को ठीक मिनट पर बजने नहीं देता। अनुमति देने के लिए फ़ोन की सेटिंग्स खोलें, फिर Apps, फिर Special app access, फिर Alarms & reminders, संगत साथी चुनें और चालू करें। हर फ़ोन पर नाम थोड़े अलग हो सकते हैं। तब तक फ़ोन का अपना अलार्म भी लगाएँ।' },
  'No alarm set': { pa: 'ਕੋਈ ਅਲਾਰਮ ਨਹੀਂ ਲੱਗਿਆ', hi: 'कोई अलार्म नहीं लगा है' },
  'Choose a time, the days and a kirtan to wake to.': { pa: 'ਜਾਗਣ ਲਈ ਸਮਾਂ, ਦਿਨ ਅਤੇ ਕੀਰਤਨ ਚੁਣੋ।', hi: 'जागने के लिए समय, दिन और कीर्तन चुनें।' },
  'Set the alarm': { pa: 'ਅਲਾਰਮ ਲਾਓ', hi: 'अलार्म लगाएँ' },
  'Change the alarm': { pa: 'ਅਲਾਰਮ ਬਦਲੋ', hi: 'अलार्म बदलें' },
  'Your alarm is set': { pa: 'ਤੁਹਾਡਾ ਅਲਾਰਮ ਲੱਗਿਆ ਹੋਇਆ ਹੈ', hi: 'आपका अलार्म लगा हुआ है' },
  'Open Settings': { pa: 'ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹੋ', hi: 'सेटिंग्स खोलें' },
};

export const ALARM_KEYS = Object.keys(D);
export const ALARM_TEXT = D;

/** The alarm's words for `en` in `lang`: English when the language is English, the switch is off, or no draft is written. */
export function alarmText(lang: Lang, en: string, values?: Record<string, string | number>, enabled = true): string {
  const s = enabled && lang !== 'en' ? D[en]?.[lang] ?? en : en;
  return values ? s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : s;
}
