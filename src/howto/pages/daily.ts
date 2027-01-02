// "How this works": Simran, the alarm, Calendar, Baby names, Sankat Mochan Shabad, Kirtan Pothi, Positive affirmations and the
// Family tree. Punjabi and Hindi are drafts until a native reader has checked them.
import { guide, s, w } from '../make.ts';

const LETTERS = w('Meaning language', 'ਅਰਥ ਦੀ ਭਾਸ਼ਾ', 'अर्थ की भाषा');
const min = (n: number) => w(`${n} min`, `${n} ਮਿੰਟ`, `${n} मिनट`);
const times = (n: number) => w(`${n} times`, `${n} ਵਾਰ`, `${n} बार`);
const SHABAD = w('A shabad', 'ਇੱਕ ਸ਼ਬਦ', 'एक शबद'), SHABAD2 = w('Another shabad', 'ਇੱਕ ਹੋਰ ਸ਼ਬਦ', 'एक और शबद');
const NAME = w('Name', 'ਨਾਮ', 'नाम'), RAAG = w('Raag', 'ਰਾਗ', 'राग');
const OVER = w('Also show words over other apps', 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਸ਼ਬਦ ਦਿਖਾਓ', 'दूसरे ऐप के ऊपर भी शब्द दिखाएँ');
const PLACES = [w('Higher', 'ਉੱਪਰ', 'ऊपर'), w('Middle', 'ਵਿਚਕਾਰ', 'बीच में'), w('Lower', 'ਹੇਠਾਂ', 'नीचे')];

export default [
  guide('simran', 'Simran', 'mala', w(
    'Count your simran here with one finger. The count of every day is kept.',
    'ਇੱਥੇ ਇੱਕ ਉਂਗਲ ਨਾਲ ਆਪਣਾ ਸਿਮਰਨ ਗਿਣੋ। ਹਰ ਦਿਨ ਦੀ ਗਿਣਤੀ ਸੇਵ ਹੋ ਜਾਂਦੀ ਹੈ।',
    'यहाँ एक उँगली से अपना सिमरन गिनें। हर दिन की गिनती सेव हो जाती है।'), [
    s('Tap the lamp to count', { k: 'count', from: 0, to: 5, of: 108 }, w(
      'Each time you say the Naam, press the lamp or the big number. The count goes up by one, and the line below fills towards your goal.',
      'ਹਰ ਵਾਰ ਨਾਮ ਜਪਣ ’ਤੇ ਦੀਵਾ ਜਾਂ ਵੱਡਾ ਨੰਬਰ ਦਬਾਓ। ਗਿਣਤੀ ਇੱਕ ਵਧਦੀ ਹੈ, ਅਤੇ ਹੇਠਲੀ ਲਾਈਨ ਤੁਹਾਡੇ ਟੀਚੇ ਵੱਲ ਭਰਦੀ ਜਾਂਦੀ ਹੈ।',
      'हर बार नाम जपने पर दीया या बड़ा नंबर दबाएँ। गिनती एक बढ़ती है, और नीचे की लाइन आपके लक्ष्य की ओर भरती जाती है।'), { at: 'top' }),
    s('Add 10', { k: 'pills', items: ['Undo last tap', 'Add 10'], pick: 1 }, w(
      'Add 10 counts ten at once. Pressed by mistake? “Undo last tap” takes the last count away.',
      '“10 ਜੋੜੋ” ਇੱਕੋ ਵਾਰ ਦਸ ਗਿਣਦਾ ਹੈ। ਗ਼ਲਤੀ ਨਾਲ ਦਬ ਗਿਆ? “ਪਿਛਲੀ ਛੋਹ ਵਾਪਸ ਕਰੋ” ਪਿਛਲੀ ਗਿਣਤੀ ਹਟਾ ਦਿੰਦਾ ਹੈ।',
      '“10 जोड़ें” एक साथ दस गिनता है। ग़लती से दब गया? “पिछला स्पर्श वापस करें” पिछली गिनती हटा देता है।'), { at: 'middle' }),
    s('Start over', { k: 'button', tone: 'ghost', then: w('The count is 0 again', 'ਗਿਣਤੀ ਫਿਰ 0 ਹੈ', 'गिनती फिर 0 है') }, w(
      'Today’s count goes back to 0. The app asks you first, and you can still bring the count back right after.',
      'ਅੱਜ ਦੀ ਗਿਣਤੀ ਮੁੜ 0 ਹੋ ਜਾਂਦੀ ਹੈ। ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ, ਅਤੇ ਉਸੇ ਵੇਲੇ ਗਿਣਤੀ ਵਾਪਸ ਵੀ ਲਿਆ ਸਕਦੇ ਹੋ।',
      'आज की गिनती फिर 0 हो जाती है। ऐप पहले पूछता है, और उसी समय गिनती वापस भी ला सकते हैं।'), { at: 'middle' }),
    s('Listen to simran', { k: 'button', icon: 'play', tone: 'ghost' }, w(
      'Plays live simran from SikhNet Radio while you count. Press the same button again to pause.',
      'ਗਿਣਦੇ ਹੋਏ ਸਿੱਖਨੈੱਟ ਰੇਡੀਓ ਤੋਂ ਲਾਈਵ ਸਿਮਰਨ ਚੱਲਦਾ ਹੈ। ਰੋਕਣ ਲਈ ਉਹੀ ਬਟਨ ਫਿਰ ਦਬਾਓ।',
      'गिनते हुए सिखनेट रेडियो से लाइव सिमरन चलता है। रोकने के लिए वही बटन फिर दबाएँ।'), { at: 'middle', on: ['radio'] }),
    s('Goal for each day', { k: 'dropdown', label: 'Usual goals', items: ['11', '108', '324', '1008'], pick: 1 }, w(
      'Type how many you want to do each day and press “Set goal”, or choose a number from “Usual goals”.',
      'ਹਰ ਦਿਨ ਕਿੰਨਾ ਸਿਮਰਨ ਕਰਨਾ ਹੈ, ਉਹ ਗਿਣਤੀ ਲਿਖ ਕੇ “ਟੀਚਾ ਤੈਅ ਕਰੋ” ਦਬਾਓ, ਜਾਂ “ਆਮ ਟੀਚੇ” ਵਿੱਚੋਂ ਚੁਣੋ।',
      'हर दिन कितना सिमरन करना है, वह नंबर लिखकर “लक्ष्य तय करें” दबाएँ, या “आम लक्ष्य” में से चुनें।'), { at: 'middle' }),
    s('Sit for a set time', { k: 'pills', items: [min(5), min(10), min(15), min(30)], pick: 1 }, w(
      'If you would rather not count, choose 5, 10, 15 or 30 minutes.',
      'ਜੇ ਗਿਣਨਾ ਨਹੀਂ ਚਾਹੁੰਦੇ, ਤਾਂ 5, 10, 15 ਜਾਂ 30 ਮਿੰਟ ਚੁਣੋ।',
      'अगर गिनना नहीं चाहते, तो 5, 10, 15 या 30 मिनट चुनें।'), { at: 'middle', on: ['simran_timer'] }),
    s('Start the timer', { k: 'button', icon: 'play' }, w(
      'The time runs while this page is open. Press again to pause, then “Go on”. “Start again from 0:00” begins a new sitting.',
      'ਇਹ ਪੇਜ ਖੁੱਲ੍ਹਾ ਰਹਿਣ ਤੱਕ ਸਮਾਂ ਚੱਲਦਾ ਹੈ। ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ, ਮੁੜ ਚਲਾਉਣ ਲਈ “ਅੱਗੇ ਚਲਾਓ”। “ਮੁੜ 0:00 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ” ਨਾਲ ਸਮਾਂ ਫਿਰ ਸ਼ੁਰੂ ਤੋਂ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ।',
      'यह पेज खुला रहने तक समय चलता है। रोकने के लिए फिर दबाएँ, दोबारा चलाने के लिए “आगे चलाएँ”। “फिर 0:00 से शुरू करें” से समय फिर शुरू से गिना जाता है।'), { at: 'middle', on: ['simran_timer'] }),
    s('Last 7 days', { k: 'page', icon: 'stats-chart', lines: [w('7 days', '7 ਦਿਨ', '7 दिन'), w('Month', 'ਮਹੀਨਾ', 'महीना'), w('In all', 'ਕੁੱਲ', 'कुल')] }, w(
      'Seven small bars show how much you did each day. A full bar means the goal was reached. The month and the whole total stand below.',
      'ਸੱਤ ਛੋਟੀਆਂ ਪੱਟੀਆਂ ਹਰ ਦਿਨ ਦਾ ਸਿਮਰਨ ਦੱਸਦੀਆਂ ਹਨ। ਭਰੀ ਪੱਟੀ ਦਾ ਮਤਲਬ ਟੀਚਾ ਪੂਰਾ ਹੋਇਆ। ਹੇਠਾਂ ਮਹੀਨੇ ਦੀ ਅਤੇ ਕੁੱਲ ਗਿਣਤੀ ਹੈ।',
      'सात छोटी पट्टियाँ हर दिन का सिमरन बताती हैं। भरी पट्टी का मतलब लक्ष्य पूरा हुआ। नीचे महीने की और कुल गिनती है।'), { at: 'end' }),
    s('Seva and streak', { k: 'rows', items: ['Seva and streak'], icon: 'diya' }, w(
      'Every full mala counts here too. Press it to see your diya and the days in a row.',
      'ਹਰ ਪੂਰੀ ਮਾਲਾ ਇੱਥੇ ਵੀ ਗਿਣੀ ਜਾਂਦੀ ਹੈ। ਆਪਣਾ ਦੀਵਾ ਅਤੇ ਲਗਾਤਾਰ ਦਿਨ ਵੇਖਣ ਲਈ ਇਸਨੂੰ ਦਬਾਓ।',
      'हर पूरी माला यहाँ भी गिनी जाती है। अपना दीया और लगातार दिन देखने के लिए इसे दबाएँ।'), { at: 'end', on: ['points'] }),
    s('Breathing ring', { k: 'switch', label: 'Breathing ring' }, w(
      'Under “More options”. A slow ring grows and shrinks around the lamp, to breathe along with.',
      '“ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਦੀਵੇ ਦੁਆਲੇ ਇੱਕ ਚੱਕਰ ਹੌਲੀ-ਹੌਲੀ ਵੱਡਾ ਤੇ ਛੋਟਾ ਹੁੰਦਾ ਹੈ, ਉਸਦੇ ਨਾਲ ਸਾਹ ਲਓ।',
      '“और विकल्प” के नीचे। दीये के चारों ओर एक घेरा धीरे-धीरे बड़ा और छोटा होता है, उसके साथ साँस लें।'), { at: 'end' }),
    s('Add your own words under the number', { k: 'form', fields: [w('For example: Waheguru ji', 'ਜਿਵੇਂ: ਵਾਹਿਗੁਰੂ ਜੀ', 'जैसे: वाहेगुरु जी')], send: 'Save' }, w(
      'Also under “More options”. Write a few words of your own and press Save. They stand under the number, and you can press them later to change them.',
      'ਇਹ ਵੀ “ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਆਪਣੇ ਕੁਝ ਸ਼ਬਦ ਲਿਖੋ ਅਤੇ “ਸੰਭਾਲੋ” ਦਬਾਓ। ਉਹ ਗਿਣਤੀ ਹੇਠਾਂ ਰਹਿੰਦੇ ਹਨ, ਬਦਲਣ ਲਈ ਉਨ੍ਹਾਂ ਨੂੰ ਦਬਾਓ।',
      'यह भी “और विकल्प” के नीचे। अपने कुछ शब्द लिखें और “सहेजें” दबाएँ। वे गिनती के नीचे रहते हैं, बदलने के लिए उन्हें दबाएँ।'), { at: 'end' }),
  ]),

  guide('alarm', w('Gurbani alarm', 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ', 'गुरबाणी अलार्म'), 'alarm', w(
    'Wake up to kirtan. The alarm rings only in the phone app, and this page opens when you press its notice.',
    'ਕੀਰਤਨ ਨਾਲ ਜਾਗੋ। ਅਲਾਰਮ ਸਿਰਫ਼ ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ ਵੱਜਦਾ ਹੈ, ਅਤੇ ਉਸਦੀ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨ ਦਬਾਉਣ ’ਤੇ ਇਹ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
    'कीर्तन के साथ जागें। अलार्म सिर्फ़ फ़ोन वाले ऐप में बजता है, और उसकी नोटिफ़िकेशन दबाने पर यह पेज खुलता है।'), [
    s(w('Set the alarm', 'ਅਲਾਰਮ ਲਾਓ', 'अलार्म लगाएँ'), { k: 'button', icon: 'alarm' }, w(
      'In the phone app, press here to open Settings. There you choose the time, the days and the kirtan, and change or turn off the alarm.',
      'ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹਣ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਉੱਥੇ ਸਮਾਂ, ਦਿਨ ਅਤੇ ਕੀਰਤਨ ਚੁਣੋ, ਅਤੇ ਅਲਾਰਮ ਬਦਲੋ ਜਾਂ ਬੰਦ ਕਰੋ।',
      'फ़ोन वाले ऐप में सेटिंग्स खोलने के लिए यहाँ दबाएँ। वहाँ समय, दिन और कीर्तन चुनें, और अलार्म बदलें या बंद करें।'), { at: 'middle', on: ['kirtan_alarm'] }),
    s('Play', { k: 'player', title: 'Kirtan' }, w(
      'When the alarm rings, press its notice and your kirtan starts here. If it does not start by itself, press Play.',
      'ਅਲਾਰਮ ਵੱਜਣ ’ਤੇ ਉਸਦੀ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨ ਦਬਾਓ, ਤੁਹਾਡਾ ਕੀਰਤਨ ਇੱਥੇ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। ਜੇ ਆਪੇ ਸ਼ੁਰੂ ਨਾ ਹੋਵੇ ਤਾਂ “ਚਲਾਓ” ਦਬਾਓ।',
      'अलार्म बजने पर उसकी नोटिफ़िकेशन दबाएँ, आपका कीर्तन यहाँ शुरू होता है। अपने आप शुरू न हो तो “चलाएँ” दबाएँ।'), { at: 'middle', on: ['kirtan_alarm'], only: 'phone' }),
    s(w('Snooze 10 minutes', '10 ਮਿੰਟ ਸਨੂਜ਼', '10 मिनट स्नूज़'), { k: 'button', icon: 'alarm' }, w(
      'A little more sleep: the kirtan stops and the alarm comes back after these minutes. You choose how many in Settings.',
      'ਥੋੜ੍ਹਾ ਹੋਰ ਸੌਣਾ ਹੈ? ਕੀਰਤਨ ਰੁਕਦਾ ਹੈ ਅਤੇ ਅਲਾਰਮ ਇੰਨੇ ਮਿੰਟਾਂ ਬਾਅਦ ਫਿਰ ਆਉਂਦਾ ਹੈ। ਮਿੰਟ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਚੁਣੋ।',
      'थोड़ा और सोना है? कीर्तन रुकता है और अलार्म इतने मिनट बाद फिर आता है। मिनट सेटिंग्स में चुनें।'), { at: 'middle', on: ['kirtan_alarm'], only: 'phone' }),
    s('Stop', { k: 'button', icon: 'stop', tone: 'ghost' }, w(
      'Stops the kirtan and takes you to the front page of the app.',
      'ਕੀਰਤਨ ਰੋਕਦਾ ਹੈ ਅਤੇ ਤੁਹਾਨੂੰ ਐਪ ਦੇ ਪਹਿਲੇ ਪੇਜ ’ਤੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'कीर्तन रोकता है और आपको ऐप के पहले पेज पर ले जाता है।'), { at: 'end', on: ['kirtan_alarm'], only: 'phone' }),
    s(w('Open my Amritvela routine', 'ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੋਲ੍ਹੋ', 'मेरा अमृत वेले का नियम खोलें'), { k: 'button', icon: 'sunny' }, w(
      'If you switched this on in Settings, press here to begin your morning banis. The kirtan goes on while you read.',
      'ਜੇ ਤੁਸੀਂ ਇਹ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਚਾਲੂ ਕੀਤਾ ਹੈ, ਤਾਂ ਸਵੇਰ ਦੀਆਂ ਬਾਣੀਆਂ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਪੜ੍ਹਦੇ ਹੋਏ ਕੀਰਤਨ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ।',
      'अगर आपने यह सेटिंग्स में चालू किया है, तो सुबह की बाणियाँ शुरू करने के लिए यहाँ दबाएँ। पढ़ते हुए कीर्तन चलता रहता है।'), { at: 'middle', on: ['kirtan_alarm', 'amritvela_routine'], only: 'phone' }),
  ]),

  guide('calendar', 'Calendar', 'calendar', w(
    'Gurpurabs, Sangrand, Puranmashi and other days, with their dates. Today’s date is at the top.',
    'ਗੁਰਪੁਰਬ, ਸੰਗਰਾਂਦ, ਪੂਰਨਮਾਸ਼ੀ ਅਤੇ ਹੋਰ ਦਿਹਾੜੇ, ਤਾਰੀਖ਼ਾਂ ਨਾਲ। ਅੱਜ ਦੀ ਤਾਰੀਖ਼ ਸਭ ਤੋਂ ਉੱਪਰ ਹੈ।',
    'गुरपुरब, संगरांद, पूरनमाशी और दूसरे ख़ास दिन, तारीख़ों के साथ। आज की तारीख़ सबसे ऊपर है।'), [
    s('Details', { k: 'button', icon: 'arrow-forward' }, w(
      'The big card shows the next special day and how many days are left. Press it to read about that day.',
      'ਵੱਡਾ ਕਾਰਡ ਅਗਲਾ ਖ਼ਾਸ ਦਿਨ ਦੱਸਦਾ ਹੈ ਅਤੇ ਕਿੰਨੇ ਦਿਨ ਬਾਕੀ ਹਨ। ਉਸ ਬਾਰੇ ਪੜ੍ਹਨ ਲਈ ਇਸਨੂੰ ਦਬਾਓ।',
      'बड़ा कार्ड अगला ख़ास दिन बताता है और कितने दिन बाकी हैं। उसके बारे में पढ़ने के लिए इसे दबाएँ।'), { at: 'top', on: ['calendar_layout'] }),
    s('Next month', { k: 'icon', icon: 'chevron-forward' }, w(
      'The two arrows beside the name of the month go back or forward one month. Today brings you back to this month.',
      'ਮਹੀਨੇ ਦੇ ਨਾਂ ਨਾਲ ਵਾਲੇ ਦੋ ਤੀਰ ਇੱਕ ਮਹੀਨਾ ਪਿੱਛੇ ਜਾਂ ਅੱਗੇ ਲੈ ਜਾਂਦੇ ਹਨ। “ਅੱਜ” ਤੁਹਾਨੂੰ ਇਸ ਮਹੀਨੇ ’ਤੇ ਵਾਪਸ ਲਿਆਉਂਦਾ ਹੈ।',
      'महीने के नाम के पास के दो तीर एक महीना पीछे या आगे ले जाते हैं। “आज” आपको इस महीने पर वापस लाता है।'), { at: 'top' }),
    s(w('Press a day', 'ਕਿਸੇ ਦਿਨ ਨੂੰ ਦਬਾਓ', 'किसी दिन को दबाएँ'), { k: 'month', day: 14 }, w(
      'A small dot under a day means something falls on it. Press the day and its events open under the month.',
      'ਦਿਨ ਹੇਠਾਂ ਛੋਟੀ ਬਿੰਦੀ ਦਾ ਮਤਲਬ ਹੈ ਕਿ ਉਸ ਦਿਨ ਕੋਈ ਦਿਹਾੜਾ ਹੈ। ਦਿਨ ਦਬਾਓ, ਉਸਦੇ ਦਿਹਾੜੇ ਮਹੀਨੇ ਹੇਠਾਂ ਖੁੱਲ੍ਹਣਗੇ।',
      'दिन के नीचे छोटी बिंदी का मतलब है कि उस दिन कुछ ख़ास है। दिन दबाएँ, उसके ख़ास दिन महीने के नीचे खुलेंगे।'), { at: 'middle' }),
    s('Show events of type', { k: 'dropdown', label: 'Show events of type', items: ['All', 'Gurpurab', 'Sangrand', 'Puranmashi'], pick: 1 }, w(
      'Choose Gurpurab, Sangrand, Puranmashi or another kind to see only those days. All shows every one again.',
      'ਸਿਰਫ਼ ਉਹੀ ਦਿਨ ਵੇਖਣ ਲਈ ਗੁਰਪੁਰਬ, ਸੰਗਰਾਂਦ, ਪੂਰਨਮਾਸ਼ੀ ਜਾਂ ਕੋਈ ਹੋਰ ਕਿਸਮ ਚੁਣੋ। “ਸਭ” ਨਾਲ ਫਿਰ ਸਾਰੇ ਦਿਸਦੇ ਹਨ।',
      'सिर्फ़ वही दिन देखने के लिए गुरपुरब, संगरांद, पूरनमाशी या कोई और टाइप चुनें। “सभी” से फिर सब दिखते हैं।'), { at: 'middle' }),
    s(w('Find a day', 'ਕੋਈ ਦਿਹਾੜਾ ਲੱਭੋ', 'कोई ख़ास दिन खोजें'), { k: 'search', typed: 'Sangrand', found: ['Sangrand'] }, w(
      'Type the name of a day in the box to find when it comes next.',
      'ਕਿਸੇ ਦਿਹਾੜੇ ਦਾ ਨਾਂ ਡੱਬੇ ਵਿੱਚ ਲਿਖੋ ਅਤੇ ਵੇਖੋ ਕਿ ਉਹ ਅੱਗੇ ਕਦੋਂ ਆਉਂਦਾ ਹੈ।',
      'किसी ख़ास दिन का नाम डिब्बे में लिखें और देखें कि वह आगे कब आता है।'), { at: 'middle', on: ['search_scopes'] }),
    s(w('Events in this month', 'ਇਸ ਮਹੀਨੇ ਦੇ ਦਿਹਾੜੇ', 'इस महीने के ख़ास दिन'), { k: 'rows', items: ['Sangrand', 'Puranmashi'], icon: 'calendar' }, w(
      'Every special day of the month, in order. Days already gone are kept behind one row: press it to see them.',
      'ਮਹੀਨੇ ਦੇ ਸਾਰੇ ਖ਼ਾਸ ਦਿਨ, ਵਾਰੀ ਸਿਰ। ਲੰਘ ਚੁੱਕੇ ਦਿਨ ਇੱਕ ਕਤਾਰ ਪਿੱਛੇ ਰਹਿੰਦੇ ਹਨ: ਵੇਖਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'महीने के सारे ख़ास दिन, क्रम से। बीत चुके दिन एक कतार के पीछे रहते हैं: देखने के लिए उसे दबाएँ।'), { at: 'middle', on: ['calendar_nanakshahi'] }),
    s('Coming up', { k: 'rows', items: ['Gurpurab', 'Sangrand', 'Shaheedi'], pick: 0 }, w(
      'The next days, the nearest first, each with the days left. “Show more” opens a longer list.',
      'ਅਗਲੇ ਦਿਹਾੜੇ, ਸਭ ਤੋਂ ਨੇੜੇ ਵਾਲਾ ਪਹਿਲਾਂ, ਹਰ ਇੱਕ ਨਾਲ ਬਾਕੀ ਦਿਨ। “ਹੋਰ ਦਿਖਾਓ” ਲੰਮੀ ਲਿਸਟ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'अगले ख़ास दिन, सबसे पास वाला पहले, हर एक के साथ बाकी दिन। “और दिखाएँ” लंबी लिस्ट खोलता है।'), { at: 'middle' }),
    s('How this date is worked out', { k: 'rows', items: ['How this date is worked out'], right: 'chevron-down', icon: 'information-circle' }, w(
      'Press any day in a list and its own page opens, with what the day is about. This line there explains the date.',
      'ਲਿਸਟ ਵਿੱਚ ਕਿਸੇ ਦਿਹਾੜੇ ਨੂੰ ਦਬਾਓ, ਉਸਦਾ ਆਪਣਾ ਪੇਜ ਖੁੱਲ੍ਹੇਗਾ ਕਿ ਉਹ ਦਿਨ ਕਿਸ ਬਾਰੇ ਹੈ। ਉੱਥੇ ਇਹ ਕਤਾਰ ਤਾਰੀਖ਼ ਸਮਝਾਉਂਦੀ ਹੈ।',
      'लिस्ट में किसी ख़ास दिन को दबाएँ, उसका अपना पेज खुलेगा कि वह दिन किस बारे में है। वहाँ यह कतार तारीख़ समझाती है।'), { at: 'middle' }),
    s(w('Remind me', 'ਮੈਨੂੰ ਯਾਦ ਕਰਵਾਓ', 'मुझे याद दिलाएँ'), { k: 'button', icon: 'notifications' }, w(
      'On the page of a day. Choose the time, and whether it reminds you one day before or on the day, then press Save.',
      'ਦਿਹਾੜੇ ਦੇ ਪੇਜ ’ਤੇ। ਸਮਾਂ ਚੁਣੋ, ਅਤੇ ਇਹ ਕਿ ਇੱਕ ਦਿਨ ਪਹਿਲਾਂ ਯਾਦ ਕਰਾਵੇ ਜਾਂ ਉਸੇ ਦਿਨ, ਫਿਰ “ਸੰਭਾਲੋ” ਦਬਾਓ।',
      'ख़ास दिन के पेज पर। समय चुनें, और यह कि एक दिन पहले याद दिलाए या उसी दिन, फिर “सहेजें” दबाएँ।'), { at: 'top', on: ['reminders_fix'] }),
    s(w('Add a reminder', 'ਯਾਦ-ਦਹਾਨੀ ਜੋੜੋ', 'रिमाइंडर जोड़ें'), { k: 'form', fields: [NAME, w('Date', 'ਤਾਰੀਖ਼', 'तारीख़'), w('Time', 'ਸਮਾਂ', 'समय')], send: w('Save', 'ਸੰਭਾਲੋ', 'सहेजें') }, w(
      'Choose a day from the calendar, or write your own, like a birthday. It can come back every year.',
      'ਕੈਲੰਡਰ ਵਿੱਚੋਂ ਦਿਨ ਚੁਣੋ, ਜਾਂ ਆਪਣਾ ਲਿਖੋ, ਜਿਵੇਂ ਜਨਮਦਿਨ। ਇਹ ਹਰ ਸਾਲ ਵੀ ਆ ਸਕਦਾ ਹੈ।',
      'कैलेंडर से दिन चुनें, या अपना लिखें, जैसे जन्मदिन। यह हर साल भी आ सकता है।'), { at: 'end', on: ['reminders_fix'] }),
    s(w('My reminders', 'ਮੇਰੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ', 'मेरे रिमाइंडर'), { k: 'switch', label: w('My reminder', 'ਮੇਰੀ ਰਿਮਾਈਂਡਰ', 'मेरा रिमाइंडर') }, w(
      'Your reminders stand here. Press one to change it, use its switch to turn it off or on, or the bin to delete it.',
      'ਤੁਹਾਡੇ ਰਿਮਾਈਂਡਰ ਇੱਥੇ ਹਨ। ਬਦਲਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ, ਬੰਦ ਜਾਂ ਚਾਲੂ ਕਰਨ ਲਈ ਉਸਦਾ ਸਵਿੱਚ, ਅਤੇ ਮਿਟਾਉਣ ਲਈ ਕੂੜੇਦਾਨ।',
      'आपके रिमाइंडर यहाँ हैं। बदलने के लिए किसी को दबाएँ, बंद या चालू करने के लिए उसका स्विच, और मिटाने के लिए कूड़ेदान।'), { at: 'end', on: ['reminders_fix'] }),
    s(w('Send me a test reminder in 1 minute', 'ਮੈਨੂੰ 1 ਮਿੰਟ ਵਿੱਚ ਇੱਕ ਪਰਖ ਯਾਦ-ਦਹਾਨੀ ਭੇਜੋ', 'मुझे 1 मिनट में एक जाँच रिमाइंडर भेजें'), { k: 'button', icon: 'notifications', tone: 'ghost' }, w(
      'Press it to see if reminders reach you. One comes after a minute. If the app asks for permission, allow it.',
      'ਇਸਨੂੰ ਦਬਾ ਕੇ ਵੇਖੋ ਕਿ ਰਿਮਾਈਂਡਰ ਤੁਹਾਡੇ ਤੱਕ ਪਹੁੰਚਦਾ ਹੈ ਜਾਂ ਨਹੀਂ। ਇੱਕ ਮਿੰਟ ਬਾਅਦ ਆਵੇਗਾ। ਐਪ ਇਜਾਜ਼ਤ ਮੰਗੇ ਤਾਂ ਦੇ ਦਿਓ।',
      'इसे दबाकर देखें कि रिमाइंडर आप तक पहुँचता है या नहीं। एक मिनट बाद आएगा। ऐप परमिशन माँगे तो दे दें।'), { at: 'end', on: ['reminders_fix'] }),
    s('About these dates', { k: 'rows', items: ['About these dates'], right: 'chevron-down' }, w(
      'Some days have two dates, by two calendars. Press here to read which calendar the app follows. For your own area, ask your Gurdwara.',
      'ਕੁਝ ਦਿਹਾੜਿਆਂ ਦੀਆਂ ਦੋ ਕੈਲੰਡਰਾਂ ਦੇ ਹਿਸਾਬ ਨਾਲ ਦੋ ਤਾਰੀਖ਼ਾਂ ਹਨ। ਐਪ ਕਿਹੜਾ ਕੈਲੰਡਰ ਵਰਤਦੀ ਹੈ, ਇੱਥੇ ਪੜ੍ਹੋ। ਆਪਣੇ ਇਲਾਕੇ ਲਈ ਗੁਰਦੁਆਰੇ ਤੋਂ ਪੁੱਛੋ।',
      'कुछ ख़ास दिनों की दो कैलेंडरों के हिसाब से दो तारीख़ें हैं। ऐप कौन-सा कैलेंडर मानता है, यहाँ पढ़ें। अपने इलाके के लिए गुरुद्वारे से पूछें।'), { at: 'end' }),
  ]),

  guide('names', 'Baby names', 'person', w(
    'Sikh names for boys and girls, each with its meaning. Find one, keep the ones you like and share them with the family.',
    'ਮੁੰਡਿਆਂ ਅਤੇ ਕੁੜੀਆਂ ਲਈ ਸਿੱਖ ਨਾਮ, ਹਰ ਇੱਕ ਅਰਥ ਨਾਲ। ਨਾਮ ਲੱਭੋ, ਪਸੰਦ ਦੇ ਸੇਵ ਕਰੋ ਅਤੇ ਪਰਿਵਾਰ ਨਾਲ ਸਾਂਝੇ ਕਰੋ।',
    'लड़कों और लड़कियों के लिए सिख नाम, हर एक अर्थ के साथ। नाम खोजें, पसंद के सेव करें और परिवार से शेयर करें।'), [
    s('Search names or meanings', { k: 'search', typed: 'Amrit', found: [w('Amritpal', 'ਅੰਮ੍ਰਿਤਪਾਲ', 'अमृतपाल'), w('Amritjot', 'ਅੰਮ੍ਰਿਤਜੋਤ', 'अमृतजोत')] }, w(
      'Type a name, a part of it, or a meaning such as light. Names that begin with it come first.',
      'ਨਾਮ, ਉਸਦਾ ਹਿੱਸਾ, ਜਾਂ ਅਰਥ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ, ਜਿਵੇਂ light। ਉਸ ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਨਾਮ ਪਹਿਲਾਂ ਆਉਂਦੇ ਹਨ।',
      'नाम, उसका हिस्सा, या अर्थ अंग्रेज़ी में लिखें, जैसे light। उससे शुरू होने वाले नाम पहले आते हैं।'), { at: 'top' }),
    s('Boy or girl', { k: 'dropdown', label: 'Boy or girl', items: ['All', 'Boys', 'Girls'], pick: 2 }, w(
      'Choose names for a boy, for a girl, or all of them.',
      'ਮੁੰਡੇ ਲਈ, ਕੁੜੀ ਲਈ, ਜਾਂ ਸਾਰੇ ਨਾਮ ਚੁਣੋ।',
      'लड़के के लिए, लड़की के लिए, या सभी नाम चुनें।'), { at: 'top' }),
    s('First letter', { k: 'letters', items: ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ'], pick: 3 }, w(
      'Choose the first letter of the name in Gurmukhi. Only names with that letter stay. The number beside a letter says how many there are.',
      'ਨਾਮ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਗੁਰਮੁਖੀ ਵਿੱਚ ਚੁਣੋ। ਸਿਰਫ਼ ਉਸ ਅੱਖਰ ਵਾਲੇ ਨਾਮ ਰਹਿਣਗੇ। ਅੱਖਰ ਨਾਲ ਲਿਖਿਆ ਨੰਬਰ ਦੱਸਦਾ ਹੈ ਕਿ ਕਿੰਨੇ ਨਾਮ ਹਨ।',
      'नाम का पहला अक्षर गुरमुखी में चुनें। सिर्फ़ उस अक्षर वाले नाम रहेंगे। अक्षर के पास का नंबर बताता है कि कितने नाम हैं।'), { at: 'top' }),
    s("Use today's Hukamnama letter", { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'The app takes the first letter of today’s Hukamnama and shows the names that begin with it. The line it came from is shown too.',
      'ਐਪ ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲੈ ਕੇ ਉਸ ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਨਾਮ ਦਿਖਾਉਂਦੀ ਹੈ। ਉਹ ਪੰਗਤੀ ਵੀ ਦਿਸਦੀ ਹੈ।',
      'ऐप आज के हुकमनामे का पहला अक्षर लेकर उससे शुरू होने वाले नाम दिखाता है। वह लाइन भी दिखती है।'), { at: 'top', on: ['names_hukam_letter'] }),
    s('Clear all', { k: 'pills', items: ['Girls', 'Clear all'], pick: 1 }, w(
      'What you chose stands above the names. Press it to take it off. When there is more than one, “Clear all” takes them all off.',
      'ਜੋ ਤੁਸੀਂ ਚੁਣਿਆ ਹੈ, ਉਹ ਨਾਵਾਂ ਦੇ ਉੱਪਰ ਲਿਖਿਆ ਹੈ। ਹਟਾਉਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ। ਇੱਕ ਤੋਂ ਵੱਧ ਹੋਣ ਤਾਂ “ਸਭ ਹਟਾਓ” ਸਾਰੀਆਂ ਆਪਸ਼ਨਾਂ ਹਟਾ ਦਿੰਦਾ ਹੈ।',
      'आपने जो चुना है, वह नामों के ऊपर लिखा है। हटाने के लिए उसे दबाएँ। एक से ज़्यादा हों तो “सब हटाएँ” सारी पसंद हटा देता है।'), { at: 'middle', on: ['names_layout'] }),
    s('Meaning', { k: 'rows', items: [w('Amandeep', 'ਅਮਨਦੀਪ', 'अमनदीप'), w('Harleen', 'ਹਰਲੀਨ', 'हरलीन')], pick: 0, right: 'heart-outline' }, w(
      'Press a name to open it: its meaning and first letter, and for many names where it comes from and how to say it.',
      'ਨਾਮ ਦਬਾ ਕੇ ਖੋਲ੍ਹੋ: ਉਸਦਾ ਅਰਥ ਅਤੇ ਪਹਿਲਾ ਅੱਖਰ, ਅਤੇ ਕਈ ਨਾਵਾਂ ਨਾਲ ਇਹ ਵੀ ਕਿ ਨਾਮ ਕਿੱਥੋਂ ਆਇਆ ਅਤੇ ਕਿਵੇਂ ਬੋਲਣਾ ਹੈ।',
      'नाम दबाकर खोलें: उसका अर्थ और पहला अक्षर, और कई नामों के साथ यह भी कि नाम कहाँ से आया और कैसे बोलें।'), { at: 'middle' }),
    s('Save this name', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
      'Press the heart beside a name, or “Save this name” when it is open. Press again to take it out.',
      'ਨਾਮ ਨਾਲ ਵਾਲਾ ਦਿਲ ਦਬਾਓ, ਜਾਂ ਖੁੱਲ੍ਹੇ ਨਾਮ ’ਤੇ “ਇਹ ਨਾਮ ਸੰਭਾਲੋ”। ਹਟਾਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'नाम के पास का दिल दबाएँ, या खुले नाम पर “यह नाम सहेजें”। हटाने के लिए फिर दबाएँ।'), { at: 'middle' }),
    s('Share', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'When a name is open, Share sends it with its meaning to anyone in your family.',
      'ਨਾਮ ਖੁੱਲ੍ਹਾ ਹੋਵੇ ਤਾਂ “ਸਾਂਝਾ ਕਰੋ” ਉਸਨੂੰ ਅਰਥ ਸਮੇਤ ਪਰਿਵਾਰ ਵਿੱਚ ਕਿਸੇ ਨੂੰ ਵੀ ਭੇਜਦਾ ਹੈ।',
      'नाम खुला हो तो “शेयर करें” उसे अर्थ के साथ परिवार में किसी को भी भेजता है।'), { at: 'end' }),
    s('Show more names', { k: 'button', tone: 'ghost', icon: 'chevron-down' }, w(
      'The list opens a part at a time. More names come as you move down, or when you press this button.',
      'ਲਿਸਟ ਥੋੜ੍ਹੀ-ਥੋੜ੍ਹੀ ਖੁੱਲ੍ਹਦੀ ਹੈ। ਹੇਠਾਂ ਜਾਣ ’ਤੇ, ਜਾਂ ਇਹ ਬਟਨ ਦਬਾਉਣ ’ਤੇ ਹੋਰ ਨਾਮ ਆਉਂਦੇ ਹਨ।',
      'लिस्ट थोड़ी-थोड़ी खुलती है। नीचे जाने पर, या यह बटन दबाने पर और नाम आते हैं।'), { at: 'end' }),
    s('Saved names', { k: 'pills', items: ['All names', 'Saved names'], pick: 1 }, w(
      'Press here to see only the names you kept. If you take one out by mistake, Undo brings it back.',
      'ਸਿਰਫ਼ ਆਪਣੇ ਸੇਵ ਕੀਤੇ ਨਾਮ ਵੇਖਣ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਗ਼ਲਤੀ ਨਾਲ ਕੋਈ ਹਟ ਜਾਵੇ ਤਾਂ “ਵਾਪਸ ਲਿਆਓ” ਦਬਾਓ।',
      'सिर्फ़ अपने सहेजे गए नाम देखने के लिए यहाँ दबाएँ। ग़लती से कोई हट जाए तो “वापस लाएँ” दबाएँ।'), { at: 'top' }),
    s('Share these names', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'Under your saved names. It sends the whole list with the meanings, so the family can choose together.',
      'ਤੁਹਾਡੇ ਸੇਵ ਕੀਤੇ ਨਾਵਾਂ ਹੇਠਾਂ। ਇਹ ਪੂਰੀ ਲਿਸਟ ਅਰਥਾਂ ਸਮੇਤ ਭੇਜਦਾ ਹੈ, ਤਾਂ ਜੋ ਪਰਿਵਾਰ ਮਿਲ ਕੇ ਚੁਣ ਸਕੇ।',
      'आपके सहेजे गए नामों के नीचे। यह पूरी लिस्ट अर्थों के साथ भेजता है, ताकि परिवार मिलकर चुन सके।'), { at: 'end' }),
  ]),

  guide('rakhya', 'Sankat Mochan Shabad', 'shield-checkmark', w(
    'Shabads that people turn to in a need, each with its meaning and audio. It is a prayer to Waheguru, not a promise.',
    'ਉਹ ਸ਼ਬਦ ਜੋ ਲੋਕ ਲੋੜ ਵੇਲੇ ਪੜ੍ਹਦੇ ਹਨ, ਅਰਥ ਅਤੇ ਆਡੀਓ ਸਮੇਤ। ਇਹ ਵਾਹਿਗੁਰੂ ਅੱਗੇ ਅਰਦਾਸ ਹੈ, ਕੋਈ ਵਾਅਦਾ ਨਹੀਂ।',
    'वे शबद जो लोग ज़रूरत के समय पढ़ते हैं, अर्थ और ऑडियो के साथ। यह वाहेगुरु के आगे अरदास है, कोई वादा नहीं।'), [
    s('App language', { k: 'dropdown', label: 'App language', items: ['English', 'Punjabi', 'Hindi'], pick: 1 }, w(
      'Choose English, Punjabi or Hindi here. The words of the whole app change.',
      'ਇੱਥੇ ਅੰਗਰੇਜ਼ੀ, ਪੰਜਾਬੀ ਜਾਂ ਹਿੰਦੀ ਚੁਣੋ। ਪੂਰੀ ਐਪ ਦੇ ਸ਼ਬਦ ਬਦਲ ਜਾਂਦੇ ਹਨ।',
      'यहाँ अंग्रेज़ी, पंजाबी या हिंदी चुनें। पूरे ऐप के शब्द बदल जाते हैं।'), { at: 'top', on: ['rakhya'] }),
    s('Playing silently', { k: 'button', label: 'Stop', icon: 'stop' }, w(
      'When a paath is playing softly or silently, this card stands at the top. It says how many times are done. Press Stop to end it.',
      'ਜਦੋਂ ਕੋਈ ਪਾਠ ਹੌਲੀ ਜਾਂ ਚੁੱਪ ਚਾਪ ਚੱਲ ਰਿਹਾ ਹੋਵੇ, ਇਹ ਕਾਰਡ ਉੱਪਰ ਦਿਸਦਾ ਹੈ ਕਿ ਕਿੰਨੀ ਵਾਰ ਹੋ ਗਿਆ। ਬੰਦ ਕਰਨ ਲਈ “ਰੋਕੋ” ਦਬਾਓ।',
      'जब कोई पाठ धीमी आवाज़ में या बिना आवाज़ चल रहा हो, यह कार्ड ऊपर दिखता है कि कितनी बार हो गया। बंद करने के लिए “रोकें” दबाएँ।'), { at: 'top', on: ['rakhya'] }),
    s('Search a need, a line or an Ang', { k: 'search', typed: '262', found: [SHABAD, SHABAD2] }, w(
      'Type a need such as travel, some words of a line, or an Ang number. The shabads that match appear below.',
      'ਕੋਈ ਲੋੜ ਲਿਖੋ ਜਿਵੇਂ ਸਫ਼ਰ, ਤੁਕ ਦੇ ਕੁਝ ਸ਼ਬਦ, ਜਾਂ ਅੰਗ ਨੰਬਰ। ਮਿਲਦੇ ਸ਼ਬਦ ਹੇਠਾਂ ਆ ਜਾਂਦੇ ਹਨ।',
      'कोई ज़रूरत लिखें जैसे सफ़र, लाइन के कुछ शब्द, या अंग नंबर। मिलते शबद नीचे आ जाते हैं।'), { at: 'top', on: ['rakhya'] }),
    s('My paath', { k: 'rows', items: ['My paath', 'Saved'], icon: 'repeat' }, w(
      'The shabads whose paath you began stand here, and under them the ones you saved. Press one to go on.',
      'ਜਿਨ੍ਹਾਂ ਸ਼ਬਦਾਂ ਦਾ ਪਾਠ ਤੁਸੀਂ ਸ਼ੁਰੂ ਕੀਤਾ ਹੈ ਉਹ ਇੱਥੇ ਹਨ, ਅਤੇ ਹੇਠਾਂ ਤੁਹਾਡੇ ਸੰਭਾਲੇ ਹੋਏ। ਅੱਗੇ ਕਰਨ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'जिन शबदों का पाठ आपने शुरू किया है वे यहाँ हैं, और नीचे आपके सहेजे गए। आगे करने के लिए किसी को दबाएँ।'), { at: 'top', on: ['rakhya'] }),
    s('Choose by need', { k: 'tiles', items: [['shield-checkmark', 'Protection and courage'], ['home', 'Children'], ['walk', 'Travel'], ['bag', 'Job, business and respect']], pick: 0 }, w(
      'Each tile is a need, with the number of shabads in it. Press one to see them.',
      'ਹਰ ਖਾਨਾ ਇੱਕ ਲੋੜ ਹੈ, ਅਤੇ ਨੰਬਰ ਦੱਸਦਾ ਹੈ ਕਿ ਉਸ ਵਿੱਚ ਕਿੰਨੇ ਸ਼ਬਦ ਹਨ। ਵੇਖਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'हर खाना एक ज़रूरत है, और नंबर बताता है कि उसमें कितने शबद हैं। देखने के लिए किसी को दबाएँ।'), { at: 'middle', on: ['rakhya'] }),
    s('Collections', { k: 'rows', items: ['Sankat Mochan', 'Japji Sahib, pauri by pauri', 'Dukh Bhanjani Sahib', 'Rakhiya de Shabad'], icon: 'book', pick: 2 }, w(
      'The same shabads as they stand together in the old gutkas. Press a collection to open its whole list.',
      'ਉਹੀ ਸ਼ਬਦ, ਜਿਵੇਂ ਪੁਰਾਣੇ ਗੁਟਕਿਆਂ ਵਿੱਚ ਇਕੱਠੇ ਹਨ। ਪੂਰੀ ਲਿਸਟ ਖੋਲ੍ਹਣ ਲਈ ਕਿਸੇ ਕਲੈਕਸ਼ਨ ਨੂੰ ਦਬਾਓ।',
      'वही शबद, जैसे पुराने गुटकों में इकट्ठे हैं। पूरी लिस्ट खोलने के लिए किसी कलेक्शन को दबाएँ।'), { at: 'middle', on: ['rakhya'] }),
    s('How to do the paath', { k: 'rows', items: ['How to do the paath', 'Words used here'], right: 'chevron-down' }, w(
      'Press to read, in a few lines, how people sit for the paath. “Words used here” explains words like vidhi and mala.',
      'ਲੋਕ ਪਾਠ ਲਈ ਕਿਵੇਂ ਬੈਠਦੇ ਹਨ, ਥੋੜ੍ਹੀਆਂ ਪੰਗਤੀਆਂ ਵਿੱਚ ਪੜ੍ਹਨ ਲਈ ਦਬਾਓ। “ਇੱਥੇ ਵਰਤੇ ਸ਼ਬਦ” ਤਰੀਕਾ ਅਤੇ ਮਾਲਾ ਵਰਗੇ ਸ਼ਬਦ ਸਮਝਾਉਂਦਾ ਹੈ।',
      'लोग पाठ के लिए कैसे बैठते हैं, कुछ लाइनों में पढ़ने के लिए दबाएँ। “यहाँ इस्तेमाल हुए शब्द” तरीका और माला जैसे शब्द समझाता है।'), { at: 'end', on: ['rakhya'] }),
  ], ['Choose by need', 'Collections', 'My paath']),

  guide('rakhya/list', w('A list of shabads', 'ਸ਼ਬਦਾਂ ਦੀ ਲਿਸਟ', 'शबदों की लिस्ट'), 'list', w(
    'All the shabads of the need or the collection you chose. Under a need, each shabad is there once.',
    'ਤੁਹਾਡੀ ਚੁਣੀ ਲੋੜ ਜਾਂ ਕਲੈਕਸ਼ਨ ਦੇ ਸਾਰੇ ਸ਼ਬਦ। ਲੋੜ ਵਾਲੀ ਲਿਸਟ ਵਿੱਚ ਹਰ ਸ਼ਬਦ ਇੱਕੋ ਵਾਰ ਹੈ।',
    'आपकी चुनी ज़रूरत या कलेक्शन के सारे शबद। ज़रूरत वाली लिस्ट में हर शबद एक ही बार है।'), [
    s(w('Open a shabad', 'ਸ਼ਬਦ ਖੋਲ੍ਹੋ', 'शबद खोलें'), { k: 'rows', items: [SHABAD, SHABAD2], pick: 0 }, w(
      'Each row says what the shabad is read for, its first line and its Ang. Press it to read, listen and do its paath.',
      'ਹਰ ਕਤਾਰ ਦੱਸਦੀ ਹੈ ਕਿ ਸ਼ਬਦ ਕਿਸ ਲਈ ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ, ਉਸਦੀ ਪਹਿਲੀ ਤੁਕ ਅਤੇ ਅੰਗ। ਪੜ੍ਹਨ, ਸੁਣਨ ਅਤੇ ਪਾਠ ਕਰਨ ਲਈ ਦਬਾਓ।',
      'हर कतार बताती है कि शबद किसलिए पढ़ा जाता है, उसकी पहली लाइन और अंग। पढ़ने, सुनने और पाठ करने के लिए दबाएँ।'), { at: 'middle', on: ['rakhya'] }),
    s('Read all 34 together', { k: 'button', icon: 'book' }, w(
      'Only in Dukh Bhanjani Sahib: opens the whole bani on one page, to read from beginning to end.',
      'ਸਿਰਫ਼ ਦੁਖ ਭੰਜਨੀ ਸਾਹਿਬ ਵਿੱਚ: ਪੂਰੀ ਬਾਣੀ ਇੱਕੋ ਪੇਜ ’ਤੇ ਖੁੱਲ੍ਹਦੀ ਹੈ, ਸ਼ੁਰੂ ਤੋਂ ਅੰਤ ਤੱਕ ਪੜ੍ਹਨ ਲਈ।',
      'सिर्फ़ दुख भंजनी साहिब में: पूरी बाणी एक ही पेज पर खुलती है, शुरू से अंत तक पढ़ने के लिए।'), { at: 'top', on: ['rakhya', 'nitnem'] }),
  ]),

  guide('rakhya/shabad', 'Do the paath', 'repeat', w(
    'One shabad with its meaning. The app plays it as many times as you choose and keeps the count for you.',
    'ਇੱਕ ਸ਼ਬਦ, ਅਰਥ ਸਮੇਤ। ਜਿੰਨੀ ਵਾਰ ਤੁਸੀਂ ਚੁਣੋ, ਐਪ ਉਸਨੂੰ ਚਲਾਉਂਦੀ ਹੈ ਅਤੇ ਗਿਣਤੀ ਆਪ ਰੱਖਦੀ ਹੈ।',
    'एक शबद, अर्थ के साथ। जितनी बार आप चुनें, ऐप उसे चलाता है और गिनती ख़ुद रखता है।'), [
    s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
      'Press Save to keep this shabad. You find it again on the first page of Sankat Mochan Shabad.',
      'ਇਹ ਸ਼ਬਦ ਰੱਖਣ ਲਈ “ਸੰਭਾਲੋ” ਦਬਾਓ। ਇਹ ਸੰਕਟ ਮੋਚਨ ਸ਼ਬਦ ਦੇ ਪਹਿਲੇ ਪੇਜ ’ਤੇ ਮਿਲੇਗਾ।',
      'यह शबद रखने के लिए “सहेजें” दबाएँ। यह संकट मोचन शबद के पहले पेज पर मिलेगा।'), { at: 'top', on: ['rakhya'] }),
    s('How people do it today', { k: 'page', icon: 'information-circle', lines: [w('How many times', 'ਕਿੰਨੀ ਵਾਰ', 'कितनी बार'), w('How many days', 'ਕਿੰਨੇ ਦਿਨ', 'कितने दिन')] }, w(
      'This card says how many times and for how many days people read it, or gives the vidhi of an old gutka. It is a tradition, not a rule.',
      'ਇਹ ਕਾਰਡ ਦੱਸਦਾ ਹੈ ਕਿ ਲੋਕ ਇਸਨੂੰ ਕਿੰਨੀ ਵਾਰ ਤੇ ਕਿੰਨੇ ਦਿਨ ਪੜ੍ਹਦੇ ਹਨ, ਜਾਂ ਪੁਰਾਣੇ ਗੁਟਕੇ ਦਾ ਤਰੀਕਾ। ਇਹ ਰਿਵਾਜ ਹੈ, ਨਿਯਮ ਨਹੀਂ।',
      'यह कार्ड बताता है कि लोग इसे कितनी बार और कितने दिन पढ़ते हैं, या पुराने गुटके का तरीका। यह रिवाज है, नियम नहीं।'), { at: 'top', on: ['rakhya'] }),
    s('Ways of reading this shabad', { k: 'rows', items: [w('11 times, 21 days', '11 ਵਾਰ, 21 ਦਿਨ', '11 बार, 21 दिन'), w('101 times, 40 days', '101 ਵਾਰ, 40 ਦਿਨ', '101 बार, 40 दिन')], pick: 1 }, w(
      'Some shabads are in two or more old gutkas, each with its own need and count. Press “Other ways of reading”, then the one you do. The repeat, the count and the reminder follow it.',
      'ਕੁਝ ਸ਼ਬਦ ਦੋ ਜਾਂ ਵੱਧ ਪੁਰਾਣੇ ਗੁਟਕਿਆਂ ਵਿੱਚ ਹਨ, ਹਰ ਇੱਕ ਦੀ ਆਪਣੀ ਲੋੜ ਤੇ ਗਿਣਤੀ। “ਪੜ੍ਹਨ ਦੇ ਹੋਰ ਤਰੀਕੇ” ਦਬਾਓ, ਫਿਰ ਜੋ ਤੁਸੀਂ ਕਰਦੇ ਹੋ, ਉਸਨੂੰ ਦਬਾਓ। ਪਾਠ, ਗਿਣਤੀ ਤੇ ਯਾਦ ਉਸੇ ਮੁਤਾਬਕ ਚੱਲਦੇ ਹਨ।',
      'कुछ शबद दो या ज़्यादा पुराने गुटकों में हैं, हर एक की अपनी ज़रूरत और गिनती। “पढ़ने के और तरीक़े” दबाएँ, फिर जो आप करते हैं, उसे दबाएँ। पाठ, गिनती और याद उसी के हिसाब से चलते हैं।'), { at: 'top', on: ['rakhya'] }),
    s('Done today', { k: 'count', from: 10, to: 11, of: 108 }, w(
      'On the left is how many are done today, on the right how many are left and how long they take. It goes up as the audio plays.',
      'ਖੱਬੇ ਪਾਸੇ ਅੱਜ ਜਿੰਨੇ ਹੋ ਗਏ, ਸੱਜੇ ਪਾਸੇ ਜਿੰਨੇ ਬਾਕੀ ਹਨ ਅਤੇ ਕਿੰਨਾ ਸਮਾਂ ਲੱਗੇਗਾ। ਆਡੀਓ ਚੱਲਣ ਨਾਲ ਗਿਣਤੀ ਵਧਦੀ ਹੈ।',
      'बाईं ओर आज जितने हो गए, दाईं ओर जितने बाकी हैं और कितना समय लगेगा। ऑडियो चलने के साथ गिनती बढ़ती है।'), { at: 'middle', on: ['rakhya'] }),
    s('Times', { k: 'dropdown', label: 'Times', items: [times(11), times(108), 'Non-stop', 'My number'], pick: 0 }, w(
      'Choose how many times it plays. “My number” lets you type your own, and “Non-stop” goes on until you press Stop.',
      'ਚੁਣੋ ਕਿ ਕਿੰਨੀ ਵਾਰ ਚੱਲੇ। “ਮੇਰੀ ਗਿਣਤੀ” ਵਿੱਚ ਆਪਣੀ ਗਿਣਤੀ ਲਿਖੋ, ਅਤੇ “ਬਿਨਾਂ ਰੁਕੇ” ਉਦੋਂ ਤੱਕ ਚੱਲਦਾ ਹੈ ਜਦ ਤੱਕ “ਰੋਕੋ” ਨਾ ਦਬਾਓ।',
      'चुनें कि कितनी बार चले। “मेरी गिनती” में अपना नंबर लिखें, और “बिना रुके” तब तक चलता है जब तक “रोकें” न दबाएँ।'), { at: 'middle', on: ['rakhya'] }),
    s('Repeat with', { k: 'dropdown', label: 'Repeat with', items: ['Paath', 'Kirtan'], pick: 1 }, w(
      'Hear the shabad as plain paath, or sung as kirtan. The box shows only where both are there.',
      'ਸ਼ਬਦ ਸਾਦੇ ਪਾਠ ਵਿੱਚ ਸੁਣੋ, ਜਾਂ ਕੀਰਤਨ ਵਿੱਚ। ਇਹ ਡੱਬਾ ਉੱਥੇ ਹੀ ਦਿਸਦਾ ਹੈ ਜਿੱਥੇ ਦੋਵੇਂ ਹੋਣ।',
      'शबद सादे पाठ में सुनें, या कीर्तन में। यह डिब्बा वहीं दिखता है जहाँ दोनों हों।'), { at: 'middle', on: ['rakhya'] }),
    s('Speed', { k: 'dropdown', label: 'Speed', items: ['1×', '1.25×', '1.5×', '2×'], pick: 1 }, w(
      'Choose slower or faster. Beside each speed stands the time the whole count will take.',
      'ਹੌਲੀ ਜਾਂ ਤੇਜ਼ ਚੁਣੋ। ਹਰ ਸਪੀਡ ਨਾਲ ਲਿਖਿਆ ਹੈ ਕਿ ਪੂਰੀ ਗਿਣਤੀ ਨੂੰ ਕਿੰਨਾ ਸਮਾਂ ਲੱਗੇਗਾ।',
      'धीमी या तेज़ चुनें। हर स्पीड के साथ लिखा है कि पूरी गिनती में कितना समय लगेगा।'), { at: 'middle', on: ['rakhya'] }),
    s('How loud', { k: 'dropdown', label: 'How loud', items: ['Aloud', 'Softly', 'Very soft', 'Whisper'], pick: 1 }, w(
      'Five steps: Aloud, Softly, Very soft, Whisper and Completely silent. The soft ones go on while you use other pages, and every time still counts.',
      'ਪੰਜ ਲੈਵਲ: ਉੱਚੀ, ਹੌਲੀ, ਬਹੁਤ ਹੌਲੀ, ਫੁਸਫੁਸਾਹਟ ਅਤੇ ਬਿਲਕੁਲ ਚੁੱਪ। ਹੌਲੀ ਆਵਾਜ਼ ਹੋਰ ਪੇਜ ਵਰਤਦੇ ਹੋਏ ਵੀ ਚੱਲਦੀ ਹੈ, ਅਤੇ ਗਿਣਤੀ ਹੁੰਦੀ ਰਹਿੰਦੀ ਹੈ।',
      'पाँच लेवल: सुनाई देती, धीमी, बहुत धीमी, फुसफुसाहट और बिल्कुल मौन। धीमी आवाज़ दूसरे पेज खोलने पर भी चलती है, और गिनती होती रहती है।'), { at: 'middle', on: ['rakhya'] }),
    s('Completely silent', { k: 'bars', label: 'Completely silent' }, w(
      'The paath plays at a very high pitch that most adults do not hear. Moving bars show it runs. Children and pets may hear it: keep the phone 1 metre from everyone, 2 at night.',
      'ਪਾਠ ਬਹੁਤ ਬਰੀਕ ਆਵਾਜ਼ ਵਿੱਚ ਚੱਲਦਾ ਹੈ, ਜੋ ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ। ਹਿੱਲਦੀਆਂ ਪੱਟੀਆਂ ਦੱਸਦੀਆਂ ਹਨ ਕਿ ਇਹ ਚੱਲ ਰਿਹਾ ਹੈ। ਬੱਚੇ ਅਤੇ ਪਾਲਤੂ ਜਾਨਵਰ ਇਸ ਨੂੰ ਸੁਣ ਸਕਦੇ ਹਨ: ਫ਼ੋਨ ਸਭ ਤੋਂ 1 ਮੀਟਰ ਦੂਰ ਰੱਖੋ, ਰਾਤ ਨੂੰ 2 ਮੀਟਰ।',
      'पाठ बहुत बारीक आवाज़ में चलता है, जो ज़्यादातर बड़ों को सुनाई नहीं देती। हिलती पट्टियाँ बताती हैं कि यह चल रहा है। बच्चे और पालतू जानवर इसे सुन सकते हैं: फ़ोन सबसे 1 मीटर दूर रखें, रात को 2 मीटर।'), { at: 'middle', on: ['rakhya'] }),
    s(w('Repeat 108 times', '108 ਵਾਰ ਦੁਹਰਾਓ', '108 बार दोहराएँ'), { k: 'button', icon: 'repeat' }, w(
      'The big button starts the paath with what you chose. Press Stop to end it. What is done stays counted.',
      'ਵੱਡਾ ਬਟਨ ਤੁਹਾਡੀ ਪਸੰਦ ਦੇ ਹਿਸਾਬ ਨਾਲ ਪਾਠ ਸ਼ੁਰੂ ਕਰਦਾ ਹੈ। ਬੰਦ ਕਰਨ ਲਈ “ਰੋਕੋ” ਦਬਾਓ। ਜੋ ਹੋ ਗਿਆ, ਉਹ ਗਿਣਿਆ ਰਹਿੰਦਾ ਹੈ।',
      'बड़ा बटन आपकी पसंद के हिसाब से पाठ शुरू करता है। बंद करने के लिए “रोकें” दबाएँ। जो हो गया, वह गिना रहता है।'), { at: 'middle', on: ['rakhya'] }),
    s('Remind me', { k: 'switch', label: 'Remind me' }, w(
      'Turn it on and choose a time and a day, or every day. The phone then tells you when it is time for this paath.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ ਅਤੇ ਸਮਾਂ ਤੇ ਦਿਨ ਚੁਣੋ, ਜਾਂ ਹਰ ਰੋਜ਼। ਫ਼ੋਨ ਤੁਹਾਨੂੰ ਇਸ ਪਾਠ ਦਾ ਸਮਾਂ ਯਾਦ ਕਰਾਏਗਾ।',
      'इसे चालू करें और समय और दिन चुनें, या हर रोज़। फ़ोन आपको इस पाठ का समय याद दिलाएगा।'), { at: 'middle', on: ['rakhya'], only: 'phone' }),
    s('Kirtan of this shabad', { k: 'rows', items: [w('Kirtan by a ragi', 'ਰਾਗੀ ਸਿੰਘ ਦਾ ਕੀਰਤਨ', 'रागी सिंह का कीर्तन'), w('Another ragi', 'ਹੋਰ ਰਾਗੀ ਸਿੰਘ', 'दूसरे रागी सिंह')], right: 'play', pick: 0 }, w(
      'Press a recording just to listen. These are not added to your count.',
      'ਸਿਰਫ਼ ਸੁਣਨ ਲਈ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ। ਇਹ ਤੁਹਾਡੀ ਗਿਣਤੀ ਵਿੱਚ ਨਹੀਂ ਜੁੜਦੀਆਂ।',
      'सिर्फ़ सुनने के लिए कोई रिकॉर्डिंग दबाएँ। ये आपकी गिनती में नहीं जुड़तीं।'), { at: 'end', on: ['rakhya'] }),
    s(LETTERS, { k: 'reading', does: 'meaning' }, w(
      'Press Punjabi, Hindi or English for the meaning under each line: one, two or all three. Letters, above them, changes the letters of the Gurbani.',
      'ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਰਥ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ: ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ। ਉੱਪਰਲਾ “ਅੱਖਰ” ਬਟਨ ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਬਦਲਦਾ ਹੈ।',
      'हर लाइन के नीचे अर्थ के लिए पंजाबी, हिंदी या अंग्रेज़ी दबाएँ: एक, दो या तीनों। ऊपर का “अक्षर” बटन गुरबाणी के अक्षर बदलता है।'), { at: 'end', on: ['rakhya'] }),
    s('Open in the Shabad reader', { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'Opens the same shabad in Kirtan Pothi, with bigger letters, a night page and a page that moves by itself.',
      'ਇਹੀ ਸ਼ਬਦ ਕੀਰਤਨ ਪੋਥੀ ਵਿੱਚ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿੱਥੇ ਵੱਡੇ ਅੱਖਰ, ਰਾਤ ਵਾਲਾ ਪੇਜ ਅਤੇ ਆਪੇ ਚੱਲਣ ਵਾਲਾ ਪੇਜ ਹੈ।',
      'यही शबद कीर्तन पोथी में खोलता है, जहाँ बड़े अक्षर, रात वाला पेज और अपने आप चलने वाला पेज है।'), { at: 'end', on: ['rakhya', 'pothi'] }),
  ]),

  guide('rakhya/rakhiya', 'Rakhiya de Shabad', 'shield-checkmark', w(
    'Six shabads that ask Waheguru for protection. Read or hear them at any time.',
    'ਛੇ ਸ਼ਬਦ ਜੋ ਵਾਹਿਗੁਰੂ ਤੋਂ ਰੱਖਿਆ ਮੰਗਦੇ ਹਨ। ਕਿਸੇ ਵੀ ਵੇਲੇ ਪੜ੍ਹੋ ਜਾਂ ਸੁਣੋ।',
    'छह शबद जो वाहेगुरु से रक्षा माँगते हैं। किसी भी समय पढ़ें या सुनें।'), [
    s('App language', { k: 'dropdown', label: 'App language', items: ['English', 'Punjabi', 'Hindi'], pick: 2 }, w(
      'Choose the language of the app here: English, Punjabi or Hindi.',
      'ਐਪ ਦੀ ਭਾਸ਼ਾ ਇੱਥੇ ਚੁਣੋ: ਅੰਗਰੇਜ਼ੀ, ਪੰਜਾਬੀ ਜਾਂ ਹਿੰਦੀ।',
      'ऐप की भाषा यहाँ चुनें: अंग्रेज़ी, पंजाबी या हिंदी।'), { at: 'top', on: ['rakhya'] }),
    s('Listen to all together', { k: 'rows', items: ['Rakhiya de Shabad', w('Another voice', 'ਹੋਰ ਆਵਾਜ਼', 'दूसरी आवाज़')], right: 'play', pick: 0 }, w(
      'Each recording has all the shabads one after another. Press to play, press again to pause.',
      'ਹਰ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਸਾਰੇ ਸ਼ਬਦ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਹਨ। ਚਲਾਉਣ ਲਈ ਦਬਾਓ, ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'हर रिकॉर्डिंग में सारे शबद एक के बाद एक हैं। चलाने के लिए दबाएँ, रोकने के लिए फिर दबाएँ।'), { at: 'top', on: ['rakhya'] }),
    s(LETTERS, { k: 'reading', does: 'meaning' }, w(
      'Press Punjabi, Hindi or English for the meaning under each line: one, two or all three. Letters, above them, changes the letters of the Gurbani.',
      'ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਰਥ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ: ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ। ਉੱਪਰਲਾ “ਅੱਖਰ” ਬਟਨ ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਬਦਲਦਾ ਹੈ।',
      'हर लाइन के नीचे अर्थ के लिए पंजाबी, हिंदी या अंग्रेज़ी दबाएँ: एक, दो या तीनों। ऊपर का “अक्षर” बटन गुरबाणी के अक्षर बदलता है।'), { at: 'top', on: ['rakhya'] }),
    s('Read and listen', { k: 'rows', items: [SHABAD, SHABAD2], numbers: true, right: 'chevron-down', pick: 1 }, w(
      'One shabad is open at a time. Press another to open it and read it with its meaning. Press it again to close it.',
      'ਇੱਕ ਵੇਲੇ ਇੱਕ ਸ਼ਬਦ ਖੁੱਲ੍ਹਾ ਰਹਿੰਦਾ ਹੈ। ਦੂਜੇ ਨੂੰ ਦਬਾਓ, ਉਹ ਅਰਥ ਸਮੇਤ ਖੁੱਲ੍ਹੇਗਾ। ਬੰਦ ਕਰਨ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'एक समय में एक शबद खुला रहता है। दूसरे को दबाएँ, वह अर्थ के साथ खुलेगा। बंद करने के लिए फिर दबाएँ।'), { at: 'middle', on: ['rakhya'] }),
    s('Do the paath', { k: 'button', icon: 'repeat' }, w(
      'Under an open shabad. It opens the page where that shabad plays again and again and the count is kept.',
      'ਖੁੱਲ੍ਹੇ ਸ਼ਬਦ ਹੇਠਾਂ। ਇਹ ਉਹ ਪੇਜ ਖੋਲ੍ਹਦਾ ਹੈ ਜਿੱਥੇ ਸ਼ਬਦ ਵਾਰ-ਵਾਰ ਚੱਲਦਾ ਹੈ ਅਤੇ ਗਿਣਤੀ ਰੱਖੀ ਜਾਂਦੀ ਹੈ।',
      'खुले शबद के नीचे। यह वह पेज खोलता है जहाँ शबद बार-बार चलता है और गिनती रखी जाती है।'), { at: 'middle', on: ['rakhya'] }),
    s('Open in the Shabad reader', { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'Opens that shabad alone in Kirtan Pothi, with all the reading choices.',
      'ਉਹ ਸ਼ਬਦ ਇਕੱਲਾ ਕੀਰਤਨ ਪੋਥੀ ਵਿੱਚ ਖੋਲ੍ਹਦਾ ਹੈ, ਪੜ੍ਹਨ ਦੀਆਂ ਸਾਰੀਆਂ ਆਪਸ਼ਨਾਂ ਨਾਲ।',
      'वह शबद अकेला कीर्तन पोथी में खोलता है, पढ़ने के सारे ऑप्शन के साथ।'), { at: 'middle', on: ['rakhya', 'pothi'] }),
  ]),

  guide('pothi', 'Kirtan Pothi', 'albums', w(
    'Find any shabad, even if you remember only a little of it. Read it slowly and listen to its kirtan.',
    'ਕੋਈ ਵੀ ਸ਼ਬਦ ਲੱਭੋ, ਭਾਵੇਂ ਥੋੜ੍ਹਾ ਜਿਹਾ ਹੀ ਯਾਦ ਹੋਵੇ। ਆਰਾਮ ਨਾਲ ਪੜ੍ਹੋ ਅਤੇ ਉਸਦਾ ਕੀਰਤਨ ਸੁਣੋ।',
    'कोई भी शबद खोजें, चाहे थोड़ा-सा ही याद हो। आराम से पढ़ें और उसका कीर्तन सुनें।'), [
    s(w('Saved shabads', 'ਸੇਵ ਕੀਤੇ ਸ਼ਬਦ', 'सहेजे गए शबद'), { k: 'rows', items: [w('Saved shabads', 'ਸੇਵ ਕੀਤੇ ਸ਼ਬਦ', 'सहेजे गए शबद')], icon: 'heart' }, w(
      'Every shabad you kept with the heart is here.',
      'ਦਿਲ ਦਬਾ ਕੇ ਸੇਵ ਕੀਤਾ ਹਰ ਸ਼ਬਦ ਇੱਥੇ ਹੈ।',
      'दिल दबाकर सेव किया हुआ हर शबद यहाँ है।'), { at: 'top', on: ['pothi'] }),
    s(w('My Gutka', 'ਮੇਰਾ ਗੁਟਕਾ', 'मेरा गुटका'), { k: 'rows', items: [w('My Gutka', 'ਮੇਰਾ ਗੁਟਕਾ', 'मेरा गुटका')], icon: 'albums' }, w(
      'Your own lists of shabads, for example for a family programme. Press here to make and open them.',
      'ਸ਼ਬਦਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਲਿਸਟਾਂ, ਜਿਵੇਂ ਘਰ ਦੇ ਪ੍ਰੋਗਰਾਮ ਲਈ। ਬਣਾਉਣ ਅਤੇ ਖੋਲ੍ਹਣ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'शबदों की आपकी अपनी लिस्टें, जैसे घर के प्रोग्राम के लिए। बनाने और खोलने के लिए यहाँ दबाएँ।'), { at: 'top', on: ['pothi'] }),
    s(w('First letters', 'ਪਹਿਲੇ ਅੱਖਰ', 'पहले अक्षर'), { k: 'letters', items: ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ'], pick: 1 }, w(
      'Under Letters, press the first letter of each word of the line you remember. Shabads with that line appear below.',
      '“ਅੱਖਰ” ਹੇਠਾਂ, ਯਾਦ ਤੁਕ ਦੇ ਹਰ ਲਫ਼ਜ਼ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਦਬਾਓ। ਉਸ ਤੁਕ ਵਾਲੇ ਸ਼ਬਦ ਹੇਠਾਂ ਆ ਜਾਂਦੇ ਹਨ।',
      '“अक्षर” के नीचे, याद लाइन के हर शब्द का पहला अक्षर दबाएँ। उस लाइन वाले शबद नीचे आ जाते हैं।'), { at: 'middle', on: ['pothi'] }),
    s(w('Letters in three languages', 'ਤਿੰਨ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਅੱਖਰ', 'तीन भाषाओं में अक्षर'), { k: 'pills', items: ['Punjabi', 'English', 'Hindi'], pick: 2 }, w(
      'Choose Punjabi, English or Hindi above the box, and the letters to press change to that language.',
      'ਡੱਬੇ ਦੇ ਉੱਪਰ ਪੰਜਾਬੀ, ਅੰਗਰੇਜ਼ੀ ਜਾਂ ਹਿੰਦੀ ਚੁਣੋ, ਦਬਾਉਣ ਵਾਲੇ ਅੱਖਰ ਉਸੇ ਭਾਸ਼ਾ ਦੇ ਹੋ ਜਾਣਗੇ।',
      'डिब्बे के ऊपर पंजाबी, अंग्रेज़ी या हिंदी चुनें, दबाने वाले अक्षर उसी भाषा के हो जाएँगे।'), { at: 'middle', on: ['pothi', 'keypads'] }),
    s(w('Anywhere in a line', 'ਤੁਕ ਵਿੱਚ ਕਿਤੇ ਵੀ', 'पंक्ति में कहीं भी'), { k: 'pills', items: [w('From the start of a line', 'ਤੁਕ ਦੇ ਸ਼ੁਰੂ ਤੋਂ', 'पंक्ति के शुरू से'), w('Anywhere in a line', 'ਤੁਕ ਵਿੱਚ ਕਿਤੇ ਵੀ', 'पंक्ति में कहीं भी')], pick: 1 }, w(
      'Choose this when you remember only the middle of a line, not its beginning.',
      'ਇਹ ਉਦੋਂ ਚੁਣੋ ਜਦੋਂ ਤੁਕ ਦਾ ਵਿਚਕਾਰਲਾ ਹਿੱਸਾ ਯਾਦ ਹੋਵੇ, ਸ਼ੁਰੂ ਵਾਲਾ ਨਹੀਂ।',
      'यह तब चुनें जब लाइन का बीच का हिस्सा याद हो, शुरू का नहीं।'), { at: 'middle', on: ['pothi'] }),
    s(w('Words', 'ਲਫ਼ਜ਼', 'शब्द'), { k: 'search', typed: 'ਨਾਮ', found: [SHABAD, SHABAD2] }, w(
      'Press Words and type any words of the line. With English words you can also search the English meaning.',
      '“ਲਫ਼ਜ਼” ਦਬਾਓ ਅਤੇ ਤੁਕ ਦੇ ਕੋਈ ਵੀ ਲਫ਼ਜ਼ ਲਿਖੋ। ਅੰਗਰੇਜ਼ੀ ਲਫ਼ਜ਼ਾਂ ਨਾਲ ਅੰਗਰੇਜ਼ੀ ਅਰਥਾਂ ਵਿੱਚ ਵੀ ਖੋਜ ਸਕਦੇ ਹੋ।',
      '“शब्द” दबाएँ और लाइन के कोई भी शब्द लिखें। अंग्रेज़ी शब्दों से अंग्रेज़ी अर्थ में भी खोज सकते हैं।'), { at: 'middle', on: ['pothi'] }),
    s('Ang', { k: 'form', fields: [w('Ang number', 'ਅੰਗ ਨੰਬਰ', 'अंग नंबर')], send: w('Go', 'ਜਾਓ', 'जाएँ') }, w(
      'Press Ang, type a number from 1 to 1430 and press Go. The shabads of that Ang open. The arrows go to the Ang before or after.',
      '“ਅੰਗ” ਦਬਾਓ, 1 ਤੋਂ 1430 ਤੱਕ ਨੰਬਰ ਲਿਖੋ ਅਤੇ “ਜਾਓ” ਦਬਾਓ। ਉਸ ਅੰਗ ਦੇ ਸ਼ਬਦ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਤੀਰ ਪਿਛਲੇ ਜਾਂ ਅਗਲੇ ਅੰਗ ’ਤੇ ਜਾਂਦੇ ਹਨ।',
      '“अंग” दबाएँ, 1 से 1430 तक नंबर लिखें और “जाएँ” दबाएँ। उस अंग के शबद खुलते हैं। तीर पिछले या अगले अंग पर जाते हैं।'), { at: 'middle', on: ['pothi'] }),
    s(RAAG, { k: 'dropdown', label: RAAG, items: [w('All raags', 'ਸਾਰੇ ਰਾਗ', 'सभी राग'), w('Asa', 'ਆਸਾ', 'आसा'), w('Bilaval', 'ਬਿਲਾਵਲ', 'बिलावल')], pick: 1 }, w(
      'Choose a raag. Open its first Ang, or search by letters or words only inside that raag.',
      'ਕੋਈ ਰਾਗ ਚੁਣੋ। ਉਸਦਾ ਪਹਿਲਾ ਅੰਗ ਖੋਲ੍ਹੋ, ਜਾਂ ਅੱਖਰਾਂ ਜਾਂ ਲਫ਼ਜ਼ਾਂ ਨਾਲ ਸਿਰਫ਼ ਉਸੇ ਰਾਗ ਵਿੱਚ ਖੋਜੋ।',
      'कोई राग चुनें। उसका पहला अंग खोलें, या अक्षरों या शब्दों से सिर्फ़ उसी राग में खोजें।'), { at: 'middle', on: ['pothi'] }),
    s(w('Shabads with kirtan', 'ਕੀਰਤਨ ਵਾਲੇ ਸ਼ਬਦ', 'कीर्तन वाले शबद'), { k: 'rows', items: [SHABAD, SHABAD2], icon: 'musical-notes', pick: 0 }, w(
      'These shabads have a recording to hear while you read. Choose a granth above them to see only its shabads.',
      'ਇਨ੍ਹਾਂ ਸ਼ਬਦਾਂ ਨਾਲ ਰਿਕਾਰਡਿੰਗ ਹੈ, ਪੜ੍ਹਦੇ ਹੋਏ ਸੁਣੋ। ਸਿਰਫ਼ ਇੱਕ ਗ੍ਰੰਥ ਦੇ ਸ਼ਬਦ ਵੇਖਣ ਲਈ ਉੱਪਰੋਂ ਚੁਣੋ।',
      'इन शबदों के साथ रिकॉर्डिंग है, पढ़ते हुए सुनें। सिर्फ़ एक ग्रंथ के शबद देखने के लिए ऊपर से चुनें।'), { at: 'end', on: ['pothi'] }),
    s(w('Recently read', 'ਹਾਲ ਹੀ ਵਿੱਚ ਪੜ੍ਹੇ', 'हाल ही में पढ़े'), { k: 'rows', items: [SHABAD], icon: 'time' }, w(
      'The shabads you opened last wait here. Clear empties this list, and Undo brings it back.',
      'ਜਿਹੜੇ ਸ਼ਬਦ ਤੁਸੀਂ ਹੁਣੇ ਖੋਲ੍ਹੇ ਸਨ, ਉਹ ਇੱਥੇ ਹਨ। “ਸਾਫ਼ ਕਰੋ” ਲਿਸਟ ਖਾਲੀ ਕਰਦਾ ਹੈ, “ਵਾਪਸ ਲਿਆਓ” ਮੁੜ ਲਿਆਉਂਦਾ ਹੈ।',
      'जो शबद आपने अभी खोले थे, वे यहाँ हैं। “साफ़ करें” लिस्ट ख़ाली करता है, “वापस लाएँ” फिर ले आता है।'), { at: 'end', on: ['pothi'] }),
  ], ['Letters', w('Ang and raag', 'ਅੰਗ ਅਤੇ ਰਾਗ', 'अंग और राग'), 'Kirtan']),

  guide('pothi/list', w('A list of shabads', 'ਸ਼ਬਦਾਂ ਦੀ ਲਿਸਟ', 'शबदों की लिस्ट'), 'list', w(
    'The shabads of one of your lists. They open without internet too.',
    'ਤੁਹਾਡੀ ਇੱਕ ਲਿਸਟ ਦੇ ਸ਼ਬਦ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਵੀ ਖੁੱਲ੍ਹਦੇ ਹਨ।',
    'आपकी एक लिस्ट के शबद। ये इंटरनेट के बिना भी खुलते हैं।'), [
    s(w('Find in the list', 'ਲਿਸਟ ਵਿੱਚ ਲੱਭੋ', 'लिस्ट में खोजें'), { k: 'search', typed: 'ਨਾਮ', found: [SHABAD] }, w(
      'In a long list, type a word here and only the shabads with it stay.',
      'ਲੰਮੀ ਲਿਸਟ ਵਿੱਚ ਇੱਥੇ ਕੋਈ ਲਫ਼ਜ਼ ਲਿਖੋ, ਸਿਰਫ਼ ਉਸ ਲਫ਼ਜ਼ ਵਾਲੇ ਸ਼ਬਦ ਰਹਿਣਗੇ।',
      'लंबी लिस्ट में यहाँ कोई शब्द लिखें, सिर्फ़ उस शब्द वाले शबद रहेंगे।'), { at: 'top', on: ['pothi', 'search_scopes'] }),
    s(w('Open a shabad', 'ਸ਼ਬਦ ਖੋਲ੍ਹੋ', 'शबद खोलें'), { k: 'rows', items: [SHABAD, SHABAD2], pick: 0 }, w(
      'Press a shabad to read it. From there, one button takes you to the next shabad of this list.',
      'ਪੜ੍ਹਨ ਲਈ ਸ਼ਬਦ ਦਬਾਓ। ਉੱਥੋਂ ਇੱਕ ਬਟਨ ਤੁਹਾਨੂੰ ਇਸ ਲਿਸਟ ਦੇ ਅਗਲੇ ਸ਼ਬਦ ’ਤੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'पढ़ने के लिए शबद दबाएँ। वहाँ से एक बटन आपको इस लिस्ट के अगले शबद पर ले जाता है।'), { at: 'middle', on: ['pothi'] }),
    s('Move up', { k: 'icon', icon: 'arrow-up' }, w(
      'The two arrows beside a shabad move it up or down, so the list is in the order you will sing.',
      'ਸ਼ਬਦ ਨਾਲ ਵਾਲੇ ਦੋ ਤੀਰ ਉਸਨੂੰ ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ ਕਰਦੇ ਹਨ, ਤਾਂ ਜੋ ਲਿਸਟ ਗਾਉਣ ਦੀ ਤਰਤੀਬ ਵਿੱਚ ਹੋਵੇ।',
      'शबद के पास के दो तीर उसे ऊपर या नीचे करते हैं, ताकि लिस्ट गाने के क्रम में हो।'), { at: 'middle', on: ['pothi'] }),
    s('Remove', { k: 'icon', icon: 'close' }, w(
      'The cross takes the shabad out of this list. Pressed by mistake? Undo brings it back.',
      'ਕਾਟੇ ਦਾ ਨਿਸ਼ਾਨ ਸ਼ਬਦ ਨੂੰ ਇਸ ਲਿਸਟ ਵਿੱਚੋਂ ਹਟਾਉਂਦਾ ਹੈ। ਗ਼ਲਤੀ ਨਾਲ ਦਬ ਗਿਆ? “ਵਾਪਸ ਲਿਆਓ” ਦਬਾਓ।',
      'काटे का निशान शबद को इस लिस्ट से हटाता है। ग़लती से दब गया? “वापस लाएँ” दबाएँ।'), { at: 'middle', on: ['pothi'] }),
    s('Rename', { k: 'form', fields: [NAME], send: w('Done', 'ਹੋ ਗਿਆ', 'हो गया') }, w(
      'Gives your own list a new name. Type it and press Done.',
      'ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਨੂੰ ਨਵਾਂ ਨਾਮ ਦਿੰਦਾ ਹੈ। ਨਾਮ ਲਿਖੋ ਅਤੇ “ਹੋ ਗਿਆ” ਦਬਾਓ।',
      'आपकी अपनी लिस्ट को नया नाम देता है। नाम लिखें और “हो गया” दबाएँ।'), { at: 'end', on: ['pothi'] }),
    s('Delete list', { k: 'button', icon: 'trash', tone: 'ghost' }, w(
      'Removes your own list from this phone. The app asks you once more before it does so.',
      'ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਮਿਟਾਉਂਦਾ ਹੈ। ਮਿਟਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਐਪ ਇੱਕ ਵਾਰ ਫਿਰ ਪੁੱਛਦੀ ਹੈ।',
      'आपकी अपनी लिस्ट इस फ़ोन से मिटाता है। मिटाने से पहले ऐप एक बार फिर पूछता है।'), { at: 'end', on: ['pothi'] }),
  ]),

  guide('pothi/gutka', w('My Gutka', 'ਮੇਰਾ ਗੁਟਕਾ', 'मेरा गुटका'), 'albums', w(
    'Your own lists of shabads, kept on this phone.',
    'ਸ਼ਬਦਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਲਿਸਟਾਂ, ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ।',
    'शबदों की आपकी अपनी लिस्टें, इसी फ़ोन में।'), [
    s(w('Open a list', 'ਸੂਚੀ ਖੋਲ੍ਹੋ', 'सूची खोलें'), { k: 'rows', items: [w('Saved shabads', 'ਸੇਵ ਕੀਤੇ ਸ਼ਬਦ', 'सहेजे गए शबद'), w('My own list', 'ਮੇਰੀ ਆਪਣੀ ਲਿਸਟ', 'मेरी अपनी लिस्ट')], pick: 1 }, w(
      'Press a list to see its shabads. The first one holds all that you saved with the heart.',
      'ਸ਼ਬਦ ਵੇਖਣ ਲਈ ਲਿਸਟ ਦਬਾਓ। ਪਹਿਲੀ ਲਿਸਟ ਵਿੱਚ ਉਹ ਸਭ ਹੈ ਜੋ ਤੁਸੀਂ ਦਿਲ ਦਬਾ ਕੇ ਸੇਵ ਕੀਤਾ।',
      'शबद देखने के लिए लिस्ट दबाएँ। पहली लिस्ट में वह सब है जो आपने दिल दबाकर सेव किया।'), { at: 'top', on: ['pothi'] }),
    s('Move down', { k: 'icon', icon: 'arrow-down' }, w(
      'The arrows beside your own lists change their order.',
      'ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਲਿਸਟਾਂ ਨਾਲ ਵਾਲੇ ਤੀਰ ਉਨ੍ਹਾਂ ਦੀ ਤਰਤੀਬ ਬਦਲਦੇ ਹਨ।',
      'आपकी अपनी लिस्टों के पास के तीर उनका क्रम बदलते हैं।'), { at: 'middle', on: ['pothi'] }),
    s('Create', { k: 'form', fields: [w('Name of the new list', 'ਨਵੀਂ ਸੂਚੀ ਦਾ ਨਾਮ', 'नई सूची का नाम')], send: 'Create' }, w(
      'Type a name, such as Sunday kirtan, and press Create. Then open any shabad and add it to this list.',
      'ਨਾਮ ਲਿਖੋ, ਜਿਵੇਂ ਐਤਵਾਰ ਦਾ ਕੀਰਤਨ, ਅਤੇ “ਬਣਾਓ” ਦਬਾਓ। ਫਿਰ ਕੋਈ ਵੀ ਸ਼ਬਦ ਖੋਲ੍ਹ ਕੇ ਇਸ ਲਿਸਟ ਵਿੱਚ ਜੋੜੋ।',
      'नाम लिखें, जैसे रविवार का कीर्तन, और “बनाएँ” दबाएँ। फिर कोई भी शबद खोलकर इस लिस्ट में जोड़ें।'), { at: 'end', on: ['pothi'] }),
  ]),

  guide('pothi/shabad', w('Reading a shabad', 'ਸ਼ਬਦ ਪੜ੍ਹਨਾ', 'शबद पढ़ना'), 'book', w(
    'Read one shabad with its meaning, and hear its kirtan if there is a recording.',
    'ਇੱਕ ਸ਼ਬਦ ਅਰਥ ਸਮੇਤ ਪੜ੍ਹੋ, ਅਤੇ ਜੇ ਰਿਕਾਰਡਿੰਗ ਹੋਵੇ ਤਾਂ ਉਸਦਾ ਕੀਰਤਨ ਸੁਣੋ।',
    'एक शबद अर्थ के साथ पढ़ें, और रिकॉर्डिंग हो तो उसका कीर्तन सुनें।'), [
    s(w('About this Shabad', 'ਇਸ ਸ਼ਬਦ ਬਾਰੇ', 'इस शबद के बारे में'), { k: 'rows', items: [w('About this Shabad', 'ਇਸ ਸ਼ਬਦ ਬਾਰੇ', 'इस शबद के बारे में')], right: 'chevron-down' }, w(
      'The Ang, the raag and the writer stand at the top. Press here for the number of the shabad and a word on respect.',
      'ਅੰਗ, ਰਾਗ ਅਤੇ ਲਿਖਣ ਵਾਲੇ ਦਾ ਨਾਂ ਸਭ ਤੋਂ ਉੱਪਰ ਹਨ। ਸ਼ਬਦ ਦਾ ਨੰਬਰ ਅਤੇ ਸਤਿਕਾਰ ਬਾਰੇ ਦੋ ਗੱਲਾਂ ਪੜ੍ਹਨ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'अंग, राग और लिखने वाले का नाम सबसे ऊपर हैं। शबद का नंबर और आदर के बारे में दो बातें पढ़ने के लिए यहाँ दबाएँ।'), { at: 'top', on: ['pothi'] }),
    s(LETTERS, { k: 'reading', does: 'meaning' }, w(
      'Press Punjabi, Hindi or English for the meaning under each line: one, two or all three. Letters, above them, changes the letters of the Gurbani.',
      'ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਰਥ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ: ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ। ਉੱਪਰਲਾ “ਅੱਖਰ” ਬਟਨ ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਬਦਲਦਾ ਹੈ।',
      'हर लाइन के नीचे अर्थ के लिए पंजाबी, हिंदी या अंग्रेज़ी दबाएँ: एक, दो या तीनों। ऊपर का “अक्षर” बटन गुरबाणी के अक्षर बदलता है।'), { at: 'top', on: ['pothi'] }),
    s(w('Mark a line', 'ਪੰਗਤੀ ’ਤੇ ਨਿਸ਼ਾਨ', 'लाइन पर निशान'), { k: 'reading', does: 'mark' }, w(
      'Press a line and it is marked, so you do not lose your place while you read or sing.',
      'ਕਿਸੇ ਪੰਗਤੀ ਨੂੰ ਦਬਾਓ, ਉਸ ’ਤੇ ਨਿਸ਼ਾਨ ਲੱਗ ਜਾਂਦਾ ਹੈ, ਪੜ੍ਹਦੇ ਜਾਂ ਗਾਉਂਦੇ ਥਾਂ ਨਹੀਂ ਗੁਆਚਦੀ।',
      'किसी लाइन को दबाएँ, उस पर निशान लग जाता है, पढ़ते या गाते हुए जगह नहीं खोती।'), { at: 'middle', on: ['pothi'] }),
    s(w('Next Shabad', 'ਅਗਲਾ ਸ਼ਬਦ', 'अगला शबद'), { k: 'button', icon: 'chevron-forward', tone: 'ghost' }, w(
      'At the end of the page: go to the next shabad of the Granth, or to the one before.',
      'ਪੇਜ ਦੇ ਅੰਤ ਵਿੱਚ: ਗ੍ਰੰਥ ਦੇ ਅਗਲੇ ਸ਼ਬਦ ’ਤੇ ਜਾਓ, ਜਾਂ ਪਿਛਲੇ ’ਤੇ।',
      'पेज के अंत में: ग्रंथ के अगले शबद पर जाएँ, या पिछले पर।'), { at: 'end', on: ['pothi'] }),
    s(w('Listen to its kirtan', 'ਇਸਦਾ ਕੀਰਤਨ ਸੁਣੋ', 'इसका कीर्तन सुनें'), { k: 'player', title: 'Kirtan' }, w(
      'When a shabad has kirtan, this bar stands at the bottom. Press play. If there is more than one recording, choose the ragi above it.',
      'ਜਿਸ ਸ਼ਬਦ ਦਾ ਕੀਰਤਨ ਹੋਵੇ, ਉਸ ਹੇਠਾਂ ਇਹ ਪੱਟੀ ਹੁੰਦੀ ਹੈ। ਚਲਾਉਣ ਲਈ ਦਬਾਓ। ਇੱਕ ਤੋਂ ਵੱਧ ਰਿਕਾਰਡਿੰਗਾਂ ਹੋਣ ਤਾਂ ਉੱਪਰੋਂ ਰਾਗੀ ਸਿੰਘ ਚੁਣੋ।',
      'जिस शबद का कीर्तन हो, उसके नीचे यह पट्टी होती है। चलाने के लिए दबाएँ। एक से ज़्यादा रिकॉर्डिंग हों तो ऊपर से रागी सिंह चुनें।'), { at: 'foot', on: ['pothi'] }),
    s('Auto-scroll', { k: 'reading', does: 'scroll', by: 'arrow-down' }, w(
      'The page moves up slowly by itself, so your hands are free for the vaja. Press again to stop.',
      'ਪੇਜ ਆਪੇ ਹੌਲੀ-ਹੌਲੀ ਉੱਪਰ ਚੱਲਦਾ ਹੈ, ਹੱਥ ਵਾਜੇ ਲਈ ਖਾਲੀ ਰਹਿੰਦੇ ਹਨ। ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'पेज अपने आप धीरे-धीरे ऊपर चलता है, हाथ वाजे के लिए ख़ाली रहते हैं। रोकने के लिए फिर दबाएँ।'), { at: 'foot', on: ['pothi'] }),
    s(w('Text', 'ਲਿਖਤ', 'पाठ'), { k: 'reading', does: 'bigger', by: 'text' }, w(
      'Press Text, then A+ for bigger letters or A− for smaller ones. Speed, beside them, makes the moving page slower or faster.',
      '“ਲਿਖਤ” ਦਬਾਓ, ਫਿਰ ਵੱਡੇ ਅੱਖਰਾਂ ਲਈ A+ ਜਾਂ ਛੋਟਿਆਂ ਲਈ A−। ਨਾਲ ਹੀ “ਰਫ਼ਤਾਰ” ਚੱਲਦੇ ਪੇਜ ਨੂੰ ਹੌਲੀ ਜਾਂ ਤੇਜ਼ ਕਰਦੀ ਹੈ।',
      '“पाठ” दबाएँ, फिर बड़े अक्षरों के लिए A+ या छोटे के लिए A−। पास ही “गति” चलते पेज को धीमा या तेज़ करती है।'), { at: 'foot', on: ['pothi'] }),
    s(w('Padched', 'ਪਦਛੇਦ', 'पदछेद'), { k: 'reading', does: 'join', by: 'text' }, w(
      'Under Text. Padched has gaps between the words. Press it and it becomes Larivaar, joined together as in the old birs.',
      '“ਲਿਖਤ” ਹੇਠਾਂ। ਪਦਛੇਦ ਵਿੱਚ ਲਫ਼ਜ਼ ਵੱਖ-ਵੱਖ ਹਨ। ਦਬਾਉਣ ’ਤੇ ਇਹ ਲੜੀਵਾਰ ਹੋ ਜਾਂਦਾ ਹੈ, ਪੁਰਾਣੀਆਂ ਬੀੜਾਂ ਵਾਂਗ ਜੁੜਿਆ ਹੋਇਆ।',
      '“पाठ” के नीचे। पदछेद में शब्द अलग-अलग हैं। दबाने पर यह लड़ीवार हो जाता है, पुरानी बीड़ों की तरह जुड़ा हुआ।'), { at: 'foot', on: ['pothi'] }),
    s('Night', { k: 'pills', items: ['Night', w('Screen on', 'ਸਕਰੀਨ ਚਾਲੂ', 'स्क्रीन चालू')], pick: 1 }, w(
      'Also under Text. Night makes the page dark. “Screen on” keeps the screen from going off while you read.',
      'ਇਹ ਵੀ “ਲਿਖਤ” ਹੇਠਾਂ। “ਰਾਤ” ਪੇਜ ਡਾਰਕ ਕਰਦਾ ਹੈ। “ਸਕਰੀਨ ਚਾਲੂ” ਪੜ੍ਹਦੇ ਹੋਏ ਸਕਰੀਨ ਬੰਦ ਨਹੀਂ ਹੋਣ ਦਿੰਦਾ।',
      'यह भी “पाठ” के नीचे। “रात” पेज को डार्क करता है। “स्क्रीन चालू” पढ़ते हुए स्क्रीन बंद नहीं होने देता।'), { at: 'foot', on: ['pothi'] }),
    s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
      'Press the heart to keep this shabad. You find it again on the first page of Kirtan Pothi.',
      'ਇਹ ਸ਼ਬਦ ਸੇਵ ਕਰਨ ਲਈ ਦਿਲ ਦਬਾਓ। ਇਹ ਕੀਰਤਨ ਪੋਥੀ ਦੇ ਪਹਿਲੇ ਪੇਜ ’ਤੇ ਮਿਲੇਗਾ।',
      'यह शबद सेव करने के लिए दिल दबाएँ। यह कीर्तन पोथी के पहले पेज पर मिलेगा।'), { at: 'foot', on: ['pothi'] }),
    s(w('Add to a list', 'ਸੂਚੀ ਵਿੱਚ ਜੋੜੋ', 'सूची में जोड़ें'), { k: 'button', icon: 'add-circle' }, w(
      'Under More. Press the list you want, or make a new one right there.',
      '“ਹੋਰ” ਹੇਠਾਂ। ਜਿਹੜੀ ਲਿਸਟ ਚਾਹੀਦੀ ਹੈ ਉਸਨੂੰ ਦਬਾਓ, ਜਾਂ ਉੱਥੇ ਹੀ ਨਵੀਂ ਬਣਾਓ।',
      '“और” के नीचे। जो लिस्ट चाहिए उसे दबाएँ, या वहीं नई बनाएँ।'), { at: 'foot', on: ['pothi'] }),
    s('Share', { k: 'pills', items: ['Copy', 'Share'], pick: 1 }, w(
      'Also under More. Share sends the shabad to someone. Copy keeps it ready to put in a message.',
      'ਇਹ ਵੀ “ਹੋਰ” ਹੇਠਾਂ। “ਸਾਂਝਾ ਕਰੋ” ਸ਼ਬਦ ਕਿਸੇ ਨੂੰ ਭੇਜਦਾ ਹੈ। “ਕਾਪੀ ਕਰੋ” ਉਸਨੂੰ ਮੈਸੇਜ ਵਿੱਚ ਪਾਉਣ ਲਈ ਤਿਆਰ ਰੱਖਦਾ ਹੈ।',
      'यह भी “और” के नीचे। “शेयर करें” शबद किसी को भेजता है। “कॉपी करें” उसे मैसेज में डालने के लिए तैयार रखता है।'), { at: 'foot', on: ['pothi'] }),
    s(w('Next in your list', 'ਤੁਹਾਡੀ ਲਿਸਟ ਵਿੱਚ ਅਗਲਾ', 'आपकी लिस्ट में अगला'), { k: 'icon', icon: 'chevron-forward' }, w(
      'If you opened the shabad from one of your lists, two arrows at the bottom go to the next or the previous one in it.',
      'ਜੇ ਸ਼ਬਦ ਆਪਣੀ ਕਿਸੇ ਲਿਸਟ ਵਿੱਚੋਂ ਖੋਲ੍ਹਿਆ ਹੈ, ਤਾਂ ਹੇਠਲੇ ਦੋ ਤੀਰ ਲਿਸਟ ਦੇ ਅਗਲੇ ਜਾਂ ਪਿਛਲੇ ਸ਼ਬਦ ’ਤੇ ਜਾਂਦੇ ਹਨ।',
      'अगर शबद अपनी किसी लिस्ट से खोला है, तो नीचे के दो तीर लिस्ट के अगले या पिछले शबद पर जाते हैं।'), { at: 'foot', on: ['pothi'] }),
  ]),

  guide('affirmations', 'Positive affirmations', 'leaf', w(
    'Short, kind sentences that come on the screen one at a time. You can add a voice and a soft sound.',
    'ਛੋਟੇ, ਚੰਗੇ ਵਾਕ ਜੋ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਸਕਰੀਨ ’ਤੇ ਆਉਂਦੇ ਹਨ। ਆਵਾਜ਼ ਅਤੇ ਹਲਕੀ ਧੁਨ ਵੀ ਲਾ ਸਕਦੇ ਹੋ।',
    'छोटे, अच्छे वाक्य जो एक-एक करके स्क्रीन पर आते हैं। आवाज़ और हल्का साउंड भी लगा सकते हैं।'), [
    s(w('On this computer', 'ਇਸ ਕੰਪਿਊਟਰ ਉੱਤੇ', 'इस कंप्यूटर पर'), { k: 'button', label: 'Start', icon: 'play' }, w(
      'On a computer, press Start and faint words come and go while this page is open, in Chrome and Edge in a small window over your other work.',
      'ਕੰਪਿਊਟਰ ’ਤੇ “ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ, ਹਲਕੇ ਸ਼ਬਦ ਆਉਂਦੇ-ਜਾਂਦੇ ਰਹਿਣਗੇ ਜਦ ਤੱਕ ਇਹ ਪੇਜ ਖੁੱਲ੍ਹਾ ਹੈ। ਕ੍ਰੋਮ ਅਤੇ ਐੱਜ ਵਿੱਚ ਇਹ ਛੋਟੀ ਖਿੜਕੀ ਵਿੱਚ ਦਿਸਦੇ ਹਨ।',
      'कंप्यूटर पर “शुरू करें” दबाएँ, हल्के शब्द आते-जाते रहेंगे जब तक यह पेज खुला है। क्रोम और एज में ये छोटी खिड़की में दिखते हैं।'), { at: 'top', on: ['affirmations', 'affirm_small_window'], only: 'web' }),
    s(w('Program for Windows', 'ਵਿੰਡੋਜ਼ ਲਈ ਪ੍ਰੋਗਰਾਮ', 'विंडोज़ के लिए प्रोग्राम'), { k: 'button', icon: 'download' }, w(
      'Open this page on a Windows computer to download a small program. It shows the words over every program, without internet.',
      'ਵਿੰਡੋਜ਼ ਕੰਪਿਊਟਰ ’ਤੇ ਇਹ ਪੇਜ ਖੋਲ੍ਹ ਕੇ ਛੋਟਾ ਪ੍ਰੋਗਰਾਮ ਡਾਊਨਲੋਡ ਕਰੋ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ, ਹਰ ਪ੍ਰੋਗਰਾਮ ਉੱਤੇ ਸ਼ਬਦ ਦਿਖਾਉਂਦਾ ਹੈ।',
      'विंडोज़ कंप्यूटर पर यह पेज खोलकर छोटा प्रोग्राम डाउनलोड करें। यह इंटरनेट के बिना, हर प्रोग्राम के ऊपर शब्द दिखाता है।'), { at: 'top', on: ['affirmations', 'affirm_windows'] }),
    s('I understand', { k: 'button', icon: 'checkmark' }, w(
      'The first time, a short note stands here. Read it and press this button, then the themes open.',
      'ਪਹਿਲੀ ਵਾਰ ਇੱਥੇ ਇੱਕ ਛੋਟਾ ਨੋਟ ਹੁੰਦਾ ਹੈ। ਉਸਨੂੰ ਪੜ੍ਹ ਕੇ ਇਹ ਬਟਨ ਦਬਾਓ, ਫਿਰ ਟੌਪਿਕ ਖੁੱਲ੍ਹ ਜਾਂਦੇ ਹਨ।',
      'पहली बार यहाँ एक छोटा नोट होता है। उसे पढ़कर यह बटन दबाएँ, फिर टॉपिक खुल जाते हैं।'), { at: 'top', on: ['affirmations'] }),
    s('Themes', { k: 'rows', items: ['Calm', 'Confidence', 'Gratitude', 'Courage'], icon: 'leaf', pick: 0 }, w(
      'Press a theme, such as Calm or Courage, and its sentences start at once.',
      'ਕੋਈ ਟੌਪਿਕ ਦਬਾਓ, ਜਿਵੇਂ ਸ਼ਾਂਤੀ ਜਾਂ ਹਿੰਮਤ, ਉਸਦੇ ਵਾਕ ਉਸੇ ਵੇਲੇ ਸ਼ੁਰੂ ਹੋ ਜਾਂਦੇ ਹਨ।',
      'कोई टॉपिक दबाएँ, जैसे शांति या हिम्मत, उसके वाक्य उसी समय शुरू हो जाते हैं।'), { at: 'middle', on: ['affirmations'] }),
    s('See and change', { k: 'button', tone: 'ghost', icon: 'create' }, w(
      'Beside every theme. It opens all its sentences, where you can change them, hide some or add your own.',
      'ਹਰ ਟੌਪਿਕ ਦੇ ਨਾਲ। ਇਹ ਉਸਦੇ ਸਾਰੇ ਵਾਕ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿੱਥੇ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਬਦਲ, ਲੁਕਾ ਜਾਂ ਆਪਣੇ ਜੋੜ ਸਕਦੇ ਹੋ।',
      'हर टॉपिक के साथ। यह उसके सारे वाक्य खोलता है, जहाँ आप उन्हें बदल, छिपा या अपने जोड़ सकते हैं।'), { at: 'middle', on: ['affirmations', 'affirm_edit'] }),
    s('My lists', { k: 'rows', items: ['New list'], icon: 'add' }, w(
      'Lists you made yourself stand here. Press one to play it, or “New list” to write a new one.',
      'ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਬਣਾਈਆਂ ਲਿਸਟਾਂ ਇੱਥੇ ਹਨ। ਚਲਾਉਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ, ਜਾਂ ਨਵੀਂ ਲਿਖਣ ਲਈ “ਨਵੀਂ ਸੂਚੀ”।',
      'आपकी अपनी बनाई लिस्टें यहाँ हैं। चलाने के लिए किसी को दबाएँ, या नई लिखने के लिए “नई सूची”।'), { at: 'end', on: ['affirmations'] }),
    s('Sound and look', { k: 'rows', items: ['Sound and look'], icon: 'options' }, w(
      'Opens the choices for the voice, the background sound, the colours and a daily reminder.',
      'ਆਵਾਜ਼, ਪਿੱਛੇ ਦੀ ਧੁਨ, ਰੰਗ ਅਤੇ ਰੋਜ਼ ਯਾਦ ਕਰਾਉਣ ਦੀਆਂ ਆਪਸ਼ਨਾਂ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'आवाज़, पीछे का साउंड, रंग और रोज़ याद दिलाने के ऑप्शन खोलता है।'), { at: 'end', on: ['affirmations'] }),
  ]),

  guide('affirmations/lists', 'My lists', 'list', w(
    'Your own lists of kind sentences, kept on this phone.',
    'ਚੰਗੇ ਵਾਕਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਲਿਸਟਾਂ, ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ।',
    'अच्छे वाक्यों की आपकी अपनी लिस्टें, इसी फ़ोन में।'), [
    s(w('Open a list', 'ਸੂਚੀ ਖੋਲ੍ਹੋ', 'सूची खोलें'), { k: 'rows', items: [w('Morning words', 'ਸਵੇਰ ਦੇ ਸ਼ਬਦ', 'सुबह के शब्द'), w('For the children', 'ਬੱਚਿਆਂ ਲਈ', 'बच्चों के लिए')], pick: 0 }, w(
      'Press a list to see its lines, add to it or play it.',
      'ਲਿਸਟ ਦਬਾ ਕੇ ਉਸਦੀਆਂ ਲਾਈਨਾਂ ਵੇਖੋ, ਹੋਰ ਜੋੜੋ ਜਾਂ ਉਸਨੂੰ ਚਲਾਓ।',
      'लिस्ट दबाकर उसकी लाइनें देखें, और जोड़ें या उसे चलाएँ।'), { at: 'top', on: ['affirmations'] }),
    s('Move up', { k: 'icon', icon: 'arrow-up' }, w(
      'The arrows beside a list move it up or down.',
      'ਲਿਸਟ ਨਾਲ ਵਾਲੇ ਤੀਰ ਉਸਨੂੰ ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ ਕਰਦੇ ਹਨ।',
      'लिस्ट के पास के तीर उसे ऊपर या नीचे करते हैं।'), { at: 'middle', on: ['affirmations'] }),
    s(w('Language of this list', 'ਇਸ ਸੂਚੀ ਦੀ ਭਾਸ਼ਾ', 'इस सूची की भाषा'), { k: 'dropdown', label: w('Language of this list', 'ਇਸ ਸੂਚੀ ਦੀ ਭਾਸ਼ਾ', 'इस सूची की भाषा'), items: ['English', 'Punjabi', 'Hindi'], pick: 1 }, w(
      'Choose the language you will write the new list in.',
      'ਚੁਣੋ ਕਿ ਨਵੀਂ ਲਿਸਟ ਤੁਸੀਂ ਕਿਸ ਭਾਸ਼ਾ ਵਿੱਚ ਲਿਖੋਗੇ।',
      'चुनें कि नई लिस्ट आप किस भाषा में लिखेंगे।'), { at: 'end', on: ['affirmations', 'affirm_edit'] }),
    s('New list', { k: 'form', fields: [NAME], send: 'Create' }, w(
      'Type a name and press Create. The new list appears above. Open it and write your lines.',
      'ਨਾਮ ਲਿਖੋ ਅਤੇ “ਬਣਾਓ” ਦਬਾਓ। ਨਵੀਂ ਲਿਸਟ ਉੱਪਰ ਆ ਜਾਂਦੀ ਹੈ। ਉਸਨੂੰ ਖੋਲ੍ਹ ਕੇ ਆਪਣੀਆਂ ਲਾਈਨਾਂ ਲਿਖੋ।',
      'नाम लिखें और “बनाएँ” दबाएँ। नई लिस्ट ऊपर आ जाती है। उसे खोलकर अपनी लाइनें लिखें।'), { at: 'end', on: ['affirmations'] }),
  ]),

  guide('affirmations/list', 'Change the words', 'create', w(
    'All the lines of one list. Change them, add your own, and play the list.',
    'ਇੱਕ ਲਿਸਟ ਦੀਆਂ ਸਾਰੀਆਂ ਲਾਈਨਾਂ। ਇਨ੍ਹਾਂ ਨੂੰ ਬਦਲੋ, ਆਪਣੀਆਂ ਜੋੜੋ ਅਤੇ ਲਿਸਟ ਚਲਾਓ।',
    'एक लिस्ट की सारी लाइनें। इन्हें बदलें, अपनी जोड़ें और लिस्ट चलाएँ।'), [
    s('Play this list', { k: 'button', icon: 'play' }, w(
      'The lines of this list begin to come on the screen one after another.',
      'ਇਸ ਲਿਸਟ ਦੀਆਂ ਲਾਈਨਾਂ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਸਕਰੀਨ ’ਤੇ ਆਉਣ ਲੱਗਦੀਆਂ ਹਨ।',
      'इस लिस्ट की लाइनें एक के बाद एक स्क्रीन पर आने लगती हैं।'), { at: 'top', on: ['affirmations'] }),
    s(w('Back to the original', 'ਅਸਲ ਸੂਚੀ ਤੇ ਵਾਪਸ', 'मूल सूची पर वापस'), { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'When you have changed a ready list, this brings the first words back. The app asks you to press once more.',
      'ਤਿਆਰ ਲਿਸਟ ਬਦਲਣ ਤੋਂ ਬਾਅਦ ਇਹ ਪਹਿਲਾਂ ਵਾਲੇ ਸ਼ਬਦ ਵਾਪਸ ਲਿਆਉਂਦਾ ਹੈ। ਐਪ ਇੱਕ ਵਾਰ ਹੋਰ ਦਬਾਉਣ ਲਈ ਕਹਿੰਦੀ ਹੈ।',
      'तैयार लिस्ट बदलने के बाद यह पहले वाले शब्द वापस लाता है। ऐप एक बार और दबाने को कहता है।'), { at: 'top', on: ['affirmations', 'affirm_edit'] }),
    s('Copy into my lists', { k: 'button', icon: 'copy', tone: 'ghost' }, w(
      'Makes a list of your own from a ready one. In your own list the button is called “Make a copy”.',
      'ਤਿਆਰ ਲਿਸਟ ਤੋਂ ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਬਣਾਉਂਦਾ ਹੈ। ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਵਿੱਚ ਇਸ ਬਟਨ ਦਾ ਨਾਂ “ਨਕਲ ਬਣਾਓ” ਹੈ।',
      'तैयार लिस्ट से आपकी अपनी लिस्ट बनाता है। आपकी अपनी लिस्ट में इस बटन का नाम “प्रतिलिपि बनाएँ” है।'), { at: 'top', on: ['affirmations', 'affirm_edit'] }),
    s('Rename', { k: 'form', fields: [NAME], send: 'Save' }, w(
      'In your own list: type a new name and press Save. The language of the list is chosen there too.',
      'ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਵਿੱਚ: ਨਵਾਂ ਨਾਮ ਲਿਖੋ ਅਤੇ “ਸੰਭਾਲੋ” ਦਬਾਓ। ਲਿਸਟ ਦੀ ਭਾਸ਼ਾ ਵੀ ਉੱਥੇ ਹੀ ਚੁਣੀ ਜਾਂਦੀ ਹੈ।',
      'आपकी अपनी लिस्ट में: नया नाम लिखें और “सहेजें” दबाएँ। लिस्ट की भाषा भी वहीं चुनी जाती है।'), { at: 'top', on: ['affirmations'] }),
    s('Send to TV', { k: 'form', fields: ['TV code'], send: 'Send' }, w(
      'Open Sangat Saathi on your TV, type the 6 letters it shows, and press Send. A copy of these words goes to the TV.',
      'ਟੀਵੀ ’ਤੇ ਸੰਗਤ ਸਾਥੀ ਖੋਲ੍ਹੋ, ਉੱਥੇ ਦਿਸਦੇ 6 ਅੱਖਰ ਲਿਖੋ ਅਤੇ “ਭੇਜੋ” ਦਬਾਓ। ਇਨ੍ਹਾਂ ਸ਼ਬਦਾਂ ਦੀ ਕਾਪੀ ਟੀਵੀ ’ਤੇ ਚਲੀ ਜਾਂਦੀ ਹੈ।',
      'टीवी पर संगत साथी खोलें, वहाँ दिखते 6 अक्षर लिखें और “भेजें” दबाएँ। इन शब्दों की कॉपी टीवी पर चली जाती है।'), { at: 'top', on: ['affirmations'] }),
    s('Edit', { k: 'button', icon: 'create', tone: 'ghost' }, w(
      'Press Edit beside a line and write it your way. It is saved as you type. Press Done when you finish.',
      'ਲਾਈਨ ਨਾਲ “ਬਦਲੋ” ਦਬਾਓ ਅਤੇ ਆਪਣੇ ਢੰਗ ਨਾਲ ਲਿਖੋ। ਲਿਖਦੇ ਸਾਰ ਇਹ ਸੇਵ ਹੋ ਜਾਂਦੀ ਹੈ। ਅੰਤ ਵਿੱਚ “ਹੋ ਗਿਆ” ਦਬਾਓ।',
      'लाइन के पास “बदलें” दबाएँ और अपने ढंग से लिखें। लिखते ही यह सेव हो जाती है। अंत में “हो गया” दबाएँ।'), { at: 'middle', on: ['affirmations'] }),
    s(w('Show this line', 'ਇਹ ਸਤਰ ਦਿਖਾਓ', 'यह पंक्ति दिखाएँ'), { k: 'icon', icon: 'eye' }, w(
      'The eye leaves a line out without deleting it. Press it again and the line comes back.',
      'ਅੱਖ ਵਾਲਾ ਬਟਨ ਲਾਈਨ ਨੂੰ ਮਿਟਾਏ ਬਿਨਾਂ ਛੱਡ ਦਿੰਦਾ ਹੈ। ਫਿਰ ਦਬਾਓ, ਲਾਈਨ ਵਾਪਸ ਆ ਜਾਂਦੀ ਹੈ।',
      'आँख वाला बटन लाइन को मिटाए बिना छोड़ देता है। फिर दबाएँ, लाइन वापस आ जाती है।'), { at: 'middle', on: ['affirmations', 'affirm_edit'] }),
    s('Move up', { k: 'icon', icon: 'arrow-up' }, w(
      'The arrows change the order of the lines.',
      'ਤੀਰ ਲਾਈਨਾਂ ਦੀ ਤਰਤੀਬ ਬਦਲਦੇ ਹਨ।',
      'तीर लाइनों का क्रम बदलते हैं।'), { at: 'middle', on: ['affirmations'] }),
    s('Remove', { k: 'icon', icon: 'trash' }, w(
      'The bin takes a line out. Undo brings it back.',
      'ਕੂੜੇਦਾਨ ਵਾਲਾ ਬਟਨ ਲਾਈਨ ਹਟਾਉਂਦਾ ਹੈ। “ਵਾਪਸ ਲਿਆਓ” ਉਸਨੂੰ ਮੁੜ ਲਿਆਉਂਦਾ ਹੈ।',
      'कूड़ेदान वाला बटन लाइन हटाता है। “वापस लाएँ” उसे फिर ले आता है।'), { at: 'middle', on: ['affirmations'] }),
    s('Record my voice', { k: 'record', label: 'Record my voice' }, w(
      'Press the microphone beside a line and say it yourself. Then your own voice can play. The recording never leaves this phone.',
      'ਲਾਈਨ ਨਾਲ ਵਾਲਾ ਮਾਈਕ ਦਬਾਓ ਅਤੇ ਆਪ ਬੋਲੋ। ਫਿਰ ਤੁਹਾਡੀ ਆਪਣੀ ਆਵਾਜ਼ ਚੱਲ ਸਕਦੀ ਹੈ। ਰਿਕਾਰਡਿੰਗ ਇਸ ਫ਼ੋਨ ਤੋਂ ਬਾਹਰ ਨਹੀਂ ਜਾਂਦੀ।',
      'लाइन के पास का माइक दबाएँ और ख़ुद बोलें। फिर आपकी अपनी आवाज़ चल सकती है। रिकॉर्डिंग इस फ़ोन से बाहर नहीं जाती।'), { at: 'middle', on: ['affirmations'], only: 'phone' }),
    s('Add a line', { k: 'form', fields: [w('Your line', 'ਤੁਹਾਡੀ ਲਾਈਨ', 'आपकी लाइन')], send: 'Add' }, w(
      'Write a short, kind sentence at the end of the list and press Add. Please do not write Gurbani here.',
      'ਲਿਸਟ ਦੇ ਅੰਤ ਵਿੱਚ ਇੱਕ ਛੋਟਾ, ਚੰਗਾ ਵਾਕ ਲਿਖੋ ਅਤੇ “ਜੋੜੋ” ਦਬਾਓ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਥੇ ਗੁਰਬਾਣੀ ਨਾ ਲਿਖੋ।',
      'लिस्ट के अंत में एक छोटा, अच्छा वाक्य लिखें और “जोड़ें” दबाएँ। कृपया यहाँ गुरबाणी न लिखें।'), { at: 'end', on: ['affirmations'] }),
    s('Delete list', { k: 'button', icon: 'trash', tone: 'ghost' }, w(
      'At the end of your own list. Press it twice, and the list is gone from this phone.',
      'ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਦੇ ਅੰਤ ਵਿੱਚ। ਦੋ ਵਾਰ ਦਬਾਓ, ਲਿਸਟ ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਮਿਟ ਜਾਂਦੀ ਹੈ।',
      'आपकी अपनी लिस्ट के अंत में। दो बार दबाएँ, लिस्ट इस फ़ोन से मिट जाती है।'), { at: 'end', on: ['affirmations'] }),
  ]),

  guide('affirmations/play', w('The player', 'ਪਲੇਅਰ', 'प्लेयर'), 'play', w(
    'The lines come here one at a time in big letters.',
    'ਇੱਥੇ ਲਾਈਨਾਂ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਵੱਡੇ ਅੱਖਰਾਂ ਵਿੱਚ ਆਉਂਦੀਆਂ ਹਨ।',
    'यहाँ लाइनें एक-एक करके बड़े अक्षरों में आती हैं।'), [
    s('Play', { k: 'icon', icon: 'play', after: 'pause' }, w(
      'The big round button starts the lines and pauses them. The button with a square stops and goes back to the first line.',
      'ਵੱਡਾ ਗੋਲ ਬਟਨ ਲਾਈਨਾਂ ਚਲਾਉਂਦਾ ਅਤੇ ਰੋਕਦਾ ਹੈ। ਚੌਰਸ ਨਿਸ਼ਾਨ ਵਾਲਾ ਬਟਨ ਬੰਦ ਕਰਕੇ ਪਹਿਲੀ ਲਾਈਨ ’ਤੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'बड़ा गोल बटन लाइनें चलाता और रोकता है। चौकोर निशान वाला बटन बंद करके पहली लाइन पर ले जाता है।'), { at: 'middle', on: ['affirmations'] }),
    s('Next line', { k: 'icon', icon: 'play-skip-forward' }, w(
      'Go to the next line, or with the other arrow to the previous one.',
      'ਅਗਲੀ ਲਾਈਨ ’ਤੇ ਜਾਓ, ਜਾਂ ਦੂਜੇ ਤੀਰ ਨਾਲ ਪਿਛਲੀ ’ਤੇ।',
      'अगली लाइन पर जाएँ, या दूसरे तीर से पिछली पर।'), { at: 'middle', on: ['affirmations'] }),
    s('Speed', { k: 'pills', items: ['Slow', 'Normal', 'Quick'], pick: 1 }, w(
      'Choose how long each line stays: Slow, Normal or Quick.',
      'ਚੁਣੋ ਕਿ ਹਰ ਲਾਈਨ ਕਿੰਨੀ ਦੇਰ ਰਹੇ: ਹੌਲੀ, ਨਾਰਮਲ ਜਾਂ ਤੇਜ਼।',
      'चुनें कि हर लाइन कितनी देर रहे: धीमी, नॉर्मल या तेज़।'), { at: 'middle', on: ['affirmations'] }),
    s('Text size', { k: 'stepper', label: 'Text size', from: '32', to: '36' }, w(
      'A+ makes the words bigger, A− makes them smaller.',
      'A+ ਸ਼ਬਦ ਵੱਡੇ ਕਰਦਾ ਹੈ, A− ਛੋਟੇ।',
      'A+ शब्द बड़े करता है, A− छोटे।'), { at: 'middle', on: ['affirmations'] }),
    s('Dark mode', { k: 'pills', items: ['Dark mode', "What's playing", 'Sound and look'], pick: 1 }, w(
      '“Dark mode” is easy on the eyes at night. “What’s playing” tells you the voice, sound and timer. “Sound and look” opens all the choices.',
      '“ਗੂੜ੍ਹਾ ਮੋਡ” ਰਾਤ ਨੂੰ ਅੱਖਾਂ ਲਈ ਸੌਖਾ ਹੈ। “ਕੀ ਚੱਲ ਰਿਹਾ ਹੈ” ਆਵਾਜ਼, ਧੁਨ ਅਤੇ ਟਾਈਮਰ ਦੱਸਦਾ ਹੈ। “ਆਵਾਜ਼ ਅਤੇ ਦਿੱਖ” ਸਾਰੀਆਂ ਆਪਸ਼ਨਾਂ ਖੋਲ੍ਹਦਾ ਹੈ।',
      '“गहरा मोड” रात को आँखों के लिए आसान है। “क्या चल रहा है” आवाज़, साउंड और टाइमर बताता है। “आवाज़ और रूप” सारे ऑप्शन खोलता है।'), { at: 'middle', on: ['affirmations'] }),
    s('All the words in this list', { k: 'rows', items: [w('First line', 'ਪਹਿਲੀ ਲਾਈਨ', 'पहली लाइन'), w('Second line', 'ਦੂਜੀ ਲਾਈਨ', 'दूसरी लाइन'), w('Third line', 'ਤੀਜੀ ਲਾਈਨ', 'तीसरी लाइन')], numbers: true, right: 'none', pick: 0 }, w(
      'Every line of the list stands below, and the one showing now is marked. Press “Change the words”, or Edit beside a line, to change it.',
      'ਲਿਸਟ ਦੀ ਹਰ ਲਾਈਨ ਹੇਠਾਂ ਹੈ, ਅਤੇ ਹੁਣ ਵਾਲੀ ਉੱਤੇ ਨਿਸ਼ਾਨ ਹੈ। ਬਦਲਣ ਲਈ “ਸ਼ਬਦ ਬਦਲੋ”, ਜਾਂ ਲਾਈਨ ਨਾਲ “ਬਦਲੋ” ਦਬਾਓ।',
      'लिस्ट की हर लाइन नीचे है, और अभी वाली पर निशान है। बदलने के लिए “शब्द बदलें”, या लाइन के पास “बदलें” दबाएँ।'), { at: 'end', on: ['affirmations', 'affirm_edit'] }),
  ]),

  guide('affirmations/settings', 'Sound and look', 'options', w(
    'Choose how the lines sound and look, and when they stop.',
    'ਚੁਣੋ ਕਿ ਲਾਈਨਾਂ ਕਿਵੇਂ ਸੁਣਨ ਅਤੇ ਦਿਸਣ, ਅਤੇ ਕਦੋਂ ਰੁਕਣ।',
    'चुनें कि लाइनें कैसे सुनाई और दिखाई दें, और कब रुकें।'), [
    s('Voice', { k: 'dropdown', label: w('Whose voice', 'ਕਿਸ ਦੀ ਆਵਾਜ਼', 'किसकी आवाज़'), items: ['No voice', "Phone's voice", 'My own voice'], pick: 1 }, w(
      'Choose words only, your phone’s voice, or the lines you recorded yourself. The volume buttons are just below.',
      'ਸਿਰਫ਼ ਸ਼ਬਦ, ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼, ਜਾਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡ ਕੀਤੀਆਂ ਲਾਈਨਾਂ ਚੁਣੋ। ਆਵਾਜ਼ ਵੱਧ-ਘੱਟ ਕਰਨ ਦੇ ਬਟਨ ਹੇਠਾਂ ਹੀ ਹਨ।',
      'सिर्फ़ शब्द, फ़ोन की आवाज़, या अपनी रिकॉर्ड की हुई लाइनें चुनें। आवाज़ कम-ज़्यादा करने के बटन नीचे ही हैं।'), { at: 'top', on: ['affirmations'] }),
    s('Background sound', { k: 'button', label: 'Choose a sound', icon: 'musical-notes', tone: 'ghost' }, w(
      'Choose soft music to play under the lines, and how loud it is. Kirtan and paath are never used here, out of respect.',
      'ਲਾਈਨਾਂ ਪਿੱਛੇ ਚੱਲਣ ਲਈ ਹਲਕਾ ਸੰਗੀਤ ਚੁਣੋ, ਅਤੇ ਉਸਦੀ ਆਵਾਜ਼। ਸਤਿਕਾਰ ਵਜੋਂ ਕੀਰਤਨ ਅਤੇ ਪਾਠ ਇੱਥੇ ਕਦੇ ਨਹੀਂ ਵਰਤੇ ਜਾਂਦੇ।',
      'लाइनों के पीछे चलने के लिए हल्का संगीत चुनें, और उसकी आवाज़। आदर के कारण कीर्तन और पाठ यहाँ कभी नहीं इस्तेमाल होते।'), { at: 'top', on: ['affirmations', 'library'] }),
    s('Mode', { k: 'pills', items: ['Normal', 'Whisper'], pick: 1 }, w(
      'Normal plays the voice as loud as you chose. In Whisper it stays quietly under the background sound.',
      '“ਸਧਾਰਨ” ਵਿੱਚ ਆਵਾਜ਼ ਤੁਹਾਡੀ ਪਸੰਦ ਜਿੰਨੀ ਹੁੰਦੀ ਹੈ। “ਫੁਸਫੁਸਾਹਟ” ਵਿੱਚ ਇਹ ਪਿੱਛੇ ਦੀ ਧੁਨ ਹੇਠਾਂ ਹੌਲੀ ਰਹਿੰਦੀ ਹੈ।',
      '“सामान्य” में आवाज़ आपकी पसंद जितनी होती है। “फुसफुसाहट” में यह पीछे के साउंड के नीचे धीमी रहती है।'), { at: 'middle', on: ['affirmations'] }),
    s('Completely silent', { k: 'bars', label: 'Completely silent' }, w(
      'The last mode in the phone app. The line plays at a very high pitch most adults do not hear; bars show it runs. Children and pets may hear it: keep it 1 metre from everyone.',
      'ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਦਾ ਆਖ਼ਰੀ ਮੋਡ। ਲਾਈਨ ਬਹੁਤ ਬਰੀਕ ਆਵਾਜ਼ ਵਿੱਚ ਚੱਲਦੀ ਹੈ, ਜੋ ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ; ਪੱਟੀਆਂ ਦੱਸਦੀਆਂ ਹਨ ਕਿ ਇਹ ਚੱਲ ਰਹੀ ਹੈ। ਬੱਚੇ ਅਤੇ ਪਾਲਤੂ ਜਾਨਵਰ ਇਸ ਨੂੰ ਸੁਣ ਸਕਦੇ ਹਨ: ਫ਼ੋਨ ਸਭ ਤੋਂ 1 ਮੀਟਰ ਦੂਰ ਰੱਖੋ।',
      'फ़ोन वाले ऐप का आख़िरी मोड। लाइन बहुत बारीक आवाज़ में चलती है, जो ज़्यादातर बड़ों को सुनाई नहीं देती; पट्टियाँ बताती हैं कि यह चल रही है। बच्चे और पालतू जानवर इसे सुन सकते हैं: फ़ोन सबसे 1 मीटर दूर रखें।'), { at: 'middle', on: ['affirmations'], only: 'phone' }),
    s('Show the Experimental Silent mode', { k: 'switch', label: 'Show the Experimental Silent mode' }, w(
      'Adds one more mode: a very quiet voice and words that flash softly. Read the warning first. It is not for anyone with epilepsy or sensitive eyes.',
      'ਇੱਕ ਹੋਰ ਮੋਡ ਜੋੜਦਾ ਹੈ: ਬਹੁਤ ਹੌਲੀ ਆਵਾਜ਼ ਅਤੇ ਹਲਕੇ ਝਪਕਦੇ ਸ਼ਬਦ। ਪਹਿਲਾਂ ਚੇਤਾਵਨੀ ਪੜ੍ਹੋ। ਮਿਰਗੀ ਜਾਂ ਰੌਸ਼ਨੀ ਤੋਂ ਤਕਲੀਫ਼ ਵਾਲੇ ਇਸਨੂੰ ਨਾ ਵਰਤਣ।',
      'एक और मोड जोड़ता है: बहुत धीमी आवाज़ और हल्के झपकते शब्द। पहले चेतावनी पढ़ें। मिर्गी या रोशनी से तकलीफ़ वाले इसे न चलाएँ।'), { at: 'middle', on: ['affirmations'] }),
    s('Speed', { k: 'dropdown', label: 'Speed', items: ['Slow', 'Normal', 'Quick'], pick: 0 }, w(
      'Choose how fast one line follows another.',
      'ਚੁਣੋ ਕਿ ਇੱਕ ਲਾਈਨ ਤੋਂ ਬਾਅਦ ਦੂਜੀ ਕਿੰਨੀ ਛੇਤੀ ਆਵੇ।',
      'चुनें कि एक लाइन के बाद दूसरी कितनी जल्दी आए।'), { at: 'middle', on: ['affirmations'] }),
    s('Order', { k: 'pills', items: ['In order', 'Shuffle'], pick: 1 }, w(
      'Play the lines one after another as written, or mixed. The switch below starts the list again when it ends.',
      'ਲਾਈਨਾਂ ਲਿਖੀ ਤਰਤੀਬ ਵਿੱਚ ਚਲਾਓ, ਜਾਂ ਮਿਕਸ ਕਰਕੇ। ਹੇਠਲਾ ਸਵਿੱਚ ਖ਼ਤਮ ਹੋਣ ’ਤੇ ਲਿਸਟ ਮੁੜ ਸ਼ੁਰੂ ਕਰਦਾ ਹੈ।',
      'लाइनें लिखे क्रम में चलाएँ, या मिक्स करके। नीचे का स्विच ख़त्म होने पर लिस्ट फिर शुरू करता है।'), { at: 'middle', on: ['affirmations'] }),
    s('Sleep timer', { k: 'dropdown', label: 'Sleep timer', items: ['Off', min(10), min(30)], pick: 1 }, w(
      'Choose after how many minutes it stops by itself. Good when you play it in bed.',
      'ਚੁਣੋ ਕਿ ਕਿੰਨੇ ਮਿੰਟਾਂ ਬਾਅਦ ਇਹ ਆਪੇ ਰੁਕ ਜਾਵੇ। ਸੌਣ ਵੇਲੇ ਚਲਾਉਣ ਲਈ ਚੰਗਾ ਹੈ।',
      'चुनें कि कितने मिनट बाद यह अपने आप रुक जाए। सोते समय चलाने के लिए अच्छा है।'), { at: 'middle', on: ['affirmations'] }),
    s('Keep the screen on while playing', { k: 'switch', label: 'Keep the screen on while playing' }, w(
      'The screen does not go off while the lines are playing.',
      'ਲਾਈਨਾਂ ਚੱਲਣ ਵੇਲੇ ਸਕਰੀਨ ਬੰਦ ਨਹੀਂ ਹੁੰਦੀ।',
      'लाइनें चलते समय स्क्रीन बंद नहीं होती।'), { at: 'middle', on: ['affirmations'] }),
    s('Colours', { k: 'pills', items: ['Cream', 'Marigold', 'Mint', 'Navy'], pick: 2 }, w(
      'Choose the colour behind the words. The switch below it makes the page dark.',
      'ਸ਼ਬਦਾਂ ਪਿਛਲਾ ਰੰਗ ਚੁਣੋ। ਉਸ ਹੇਠਲਾ ਸਵਿੱਚ ਪੇਜ ਡਾਰਕ ਕਰਦਾ ਹੈ।',
      'शब्दों के पीछे का रंग चुनें। उसके नीचे का स्विच पेज को डार्क करता है।'), { at: 'end', on: ['affirmations'] }),
    s('Text size', { k: 'stepper', label: 'Text size', from: '32', to: '36' }, w(
      'Press A+ for bigger words and A− for smaller ones.',
      'ਵੱਡੇ ਸ਼ਬਦਾਂ ਲਈ A+ ਅਤੇ ਛੋਟਿਆਂ ਲਈ A− ਦਬਾਓ।',
      'बड़े शब्दों के लिए A+ और छोटे के लिए A− दबाएँ।'), { at: 'end', on: ['affirmations'] }),
    s('Show Punjabi too', { k: 'switch', label: 'Show Punjabi too' }, w(
      'The ready lines then show in Punjabi under the English.',
      'ਫਿਰ ਤਿਆਰ ਲਾਈਨਾਂ ਅੰਗਰੇਜ਼ੀ ਹੇਠਾਂ ਪੰਜਾਬੀ ਵਿੱਚ ਵੀ ਦਿਸਦੀਆਂ ਹਨ।',
      'फिर तैयार लाइनें अंग्रेज़ी के नीचे पंजाबी में भी दिखती हैं।'), { at: 'end', on: ['affirmations'] }),
    s('Remind me every day', { k: 'switch', label: 'Remind me every day' }, w(
      'Turn it on, then choose the time with the minus and plus buttons.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ, ਫਿਰ ਮਾਈਨਸ ਅਤੇ ਪਲੱਸ ਵਾਲੇ ਬਟਨਾਂ ਨਾਲ ਸਮਾਂ ਚੁਣੋ।',
      'इसे चालू करें, फिर माइनस और प्लस वाले बटनों से समय चुनें।'), { at: 'end', on: ['affirmations'] }),
  ]),

  guide('affirmations/voice', w('Background voice', 'ਪਿੱਛੇ ਦੀ ਆਵਾਜ਼', 'पीछे की आवाज़'), 'volume-low', w(
    'A calm voice can read your lines while you do other things. Nothing starts until you turn it on.',
    'ਤੁਹਾਡੇ ਹੋਰ ਕੰਮ ਕਰਦੇ ਹੋਏ ਇੱਕ ਸ਼ਾਂਤ ਆਵਾਜ਼ ਤੁਹਾਡੀਆਂ ਲਾਈਨਾਂ ਪੜ੍ਹ ਸਕਦੀ ਹੈ। ਤੁਹਾਡੇ ਚਾਲੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ।',
    'आपके दूसरे काम करते हुए एक शांत आवाज़ आपकी लाइनें पढ़ सकती है। आपके चालू करने से पहले कुछ नहीं चलता।'), [
    s('Positive affirmations', { k: 'switch', label: 'Positive affirmations' }, w(
      'The switch at the top turns everything on or off. The first time, read the short note and agree to it.',
      'ਉੱਪਰਲਾ ਸਵਿੱਚ ਸਭ ਕੁਝ ਚਾਲੂ ਜਾਂ ਬੰਦ ਕਰਦਾ ਹੈ। ਪਹਿਲੀ ਵਾਰ ਛੋਟਾ ਨੋਟ ਪੜ੍ਹ ਕੇ ਹਾਂ ਕਰੋ।',
      'ऊपर का स्विच सब कुछ चालू या बंद करता है। पहली बार छोटा नोट पढ़कर हाँ करें।'), { at: 'top', on: ['bg_voice', 'affirm_everywhere'] }),
    s(OVER, { k: 'switch', label: OVER }, w(
      'In the part named Start, on an Android phone. The phone asks once for permission, then the faint words show over your other apps too.',
      '“ਸ਼ੁਰੂ” ਵਾਲੇ ਭਾਗ ਵਿੱਚ, ਐਂਡਰਾਇਡ ਫ਼ੋਨ ’ਤੇ। ਫ਼ੋਨ ਇੱਕ ਵਾਰ ਇਜਾਜ਼ਤ ਮੰਗਦਾ ਹੈ, ਫਿਰ ਹਲਕੇ ਸ਼ਬਦ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਦਿਸਦੇ ਹਨ।',
      '“शुरू” वाले हिस्से में, एंड्रॉइड फ़ोन पर। फ़ोन एक बार परमिशन माँगता है, फिर हल्के शब्द दूसरे ऐप के ऊपर भी दिखते हैं।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'], only: 'phone' }),
    s(w('Affirmations', 'ਸ਼ਬਦ', 'शब्द'), { k: 'rows', items: [w('First line', 'ਪਹਿਲੀ ਲਾਈਨ', 'पहली लाइन'), w('Second line', 'ਦੂਜੀ ਲਾਈਨ', 'दूसरी लाइन')], icon: 'checkmark-circle', right: 'none' }, w(
      'Choose which list is used and switch off the lines you do not want. A box finds a line by its words.',
      'ਚੁਣੋ ਕਿ ਕਿਹੜੀ ਲਿਸਟ ਚੱਲੇ ਅਤੇ ਜਿਹੜੀਆਂ ਲਾਈਨਾਂ ਨਹੀਂ ਚਾਹੀਦੀਆਂ ਉਹ ਬੰਦ ਕਰੋ। ਇੱਕ ਡੱਬੇ ਵਿੱਚ ਲਿਖ ਕੇ ਲਾਈਨ ਲੱਭ ਸਕਦੇ ਹੋ।',
      'चुनें कि कौन-सी लिस्ट चले और जो लाइनें नहीं चाहिए उन्हें बंद करें। एक डिब्बे में लिखकर लाइन खोज सकते हैं।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s(w('Position', 'ਥਾਂ', 'स्थान'), { k: 'dropdown', label: w('Position', 'ਥਾਂ', 'स्थान'), items: PLACES, pick: 1 }, w(
      'Choose where on the screen the faint line comes.',
      'ਚੁਣੋ ਕਿ ਹਲਕੀ ਲਾਈਨ ਸਕਰੀਨ ’ਤੇ ਕਿੱਥੇ ਆਵੇ।',
      'चुनें कि हल्की लाइन स्क्रीन पर कहाँ आए।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s(w('Font and colour', 'ਅੱਖਰ ਅਤੇ ਰੰਗ', 'अक्षर और रंग'), { k: 'stepper', label: w('Text size', 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', 'अक्षरों का आकार'), from: '18', to: '20' }, w(
      'Choose the size and colour of the words, and how faint they are. A small picture shows how it will look.',
      'ਸ਼ਬਦਾਂ ਦਾ ਸਾਈਜ਼, ਰੰਗ ਅਤੇ ਉਹ ਕਿੰਨੇ ਹਲਕੇ ਹੋਣ, ਇਹ ਚੁਣੋ। ਛੋਟੀ ਝਲਕ ਦੱਸਦੀ ਹੈ ਕਿ ਕਿਵੇਂ ਦਿਸੇਗਾ।',
      'शब्दों का साइज़, रंग और वे कितने हल्के हों, यह चुनें। छोटी झलक बताती है कि कैसा दिखेगा।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s(w('How often', 'ਕਿੰਨੀ ਵਾਰ', 'कितनी बार'), { k: 'stepper', label: w('Show a line every', 'ਹਰ ਇੰਨੇ ਸਮੇਂ ਬਾਅਦ ਸਤਰ ਦਿਖਾਓ', 'हर इतने समय में पंक्ति दिखाएँ'), from: '10', to: '11' }, w(
      'Set after how many seconds the next line comes. The page tells you how many that makes in an hour.',
      'ਚੁਣੋ ਕਿ ਕਿੰਨੇ ਸਕਿੰਟਾਂ ਬਾਅਦ ਅਗਲੀ ਲਾਈਨ ਆਵੇ। ਪੇਜ ਦੱਸਦਾ ਹੈ ਕਿ ਇੱਕ ਘੰਟੇ ਵਿੱਚ ਕਿੰਨੀਆਂ ਹੋਣਗੀਆਂ।',
      'चुनें कि कितने सेकंड बाद अगली लाइन आए। पेज बताता है कि एक घंटे में कितनी होंगी।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s('Voice', { k: 'dropdown', label: w('Whose voice', 'ਕਿਸ ਦੀ ਆਵਾਜ਼', 'किसकी आवाज़'), items: ["Phone's voice", w('My own recordings', 'ਮੇਰੀਆਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', 'मेरी अपनी रिकॉर्डिंग')], pick: 0 }, w(
      'Turn the voice on and choose the voice of your phone or computer, or your own recordings. Set its speed, and press “Test voice” to hear it.',
      'ਆਵਾਜ਼ ਚਾਲੂ ਕਰੋ ਅਤੇ ਫ਼ੋਨ ਜਾਂ ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼, ਜਾਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਚੁਣੋ। ਸਪੀਡ ਚੁਣੋ, ਅਤੇ ਸੁਣਨ ਲਈ “ਆਵਾਜ਼ ਪਰਖੋ” ਦਬਾਓ।',
      'आवाज़ चालू करें और फ़ोन या कंप्यूटर की आवाज़, या अपनी रिकॉर्डिंग चुनें। स्पीड चुनें, और सुनने के लिए “आवाज़ जाँचें” दबाएँ।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s('How loud', { k: 'dropdown', label: 'How loud', items: [w('Heard, as set', 'ਸੁਣਾਈ ਦਿੰਦੀ, ਜਿਵੇਂ ਚੁਣੀ', 'सुनाई देती, जैसी चुनी'), 'Softly', 'Very soft', 'Whisper'], pick: 2 }, w(
      'Under Voice. Choose from heard, softly, very soft and whisper. The two softest go on behind kirtan and other pages.',
      '“ਆਵਾਜ਼” ਹੇਠਾਂ। ਸੁਣਾਈ ਦਿੰਦੀ, ਹੌਲੀ, ਬਹੁਤ ਹੌਲੀ ਜਾਂ ਫੁਸਫੁਸਾਹਟ ਵਿੱਚੋਂ ਚੁਣੋ। ਆਖ਼ਰੀ ਦੋ ਕੀਰਤਨ ਅਤੇ ਹੋਰ ਪੇਜਾਂ ਪਿੱਛੇ ਵੀ ਚੱਲਦੀਆਂ ਹਨ।',
      '“आवाज़” के नीचे। सुनाई देती, धीमी, बहुत धीमी या फुसफुसाहट में से चुनें। आख़िरी दो कीर्तन और दूसरे पेजों के पीछे भी चलती हैं।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s('Completely silent', { k: 'bars', label: 'Completely silent' }, w(
      'The fifth step, in the phone app. The line plays at a very high pitch most adults do not hear; bars show it runs. Children and pets may hear it: keep it 1 metre from everyone.',
      'ਪੰਜਵਾਂ ਲੈਵਲ, ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ। ਲਾਈਨ ਬਹੁਤ ਬਰੀਕ ਆਵਾਜ਼ ਵਿੱਚ ਚੱਲਦੀ ਹੈ, ਜੋ ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ; ਪੱਟੀਆਂ ਦੱਸਦੀਆਂ ਹਨ ਕਿ ਇਹ ਚੱਲ ਰਹੀ ਹੈ। ਬੱਚੇ ਅਤੇ ਪਾਲਤੂ ਜਾਨਵਰ ਇਸ ਨੂੰ ਸੁਣ ਸਕਦੇ ਹਨ: ਫ਼ੋਨ ਸਭ ਤੋਂ 1 ਮੀਟਰ ਦੂਰ ਰੱਖੋ।',
      'पाँचवाँ लेवल, फ़ोन वाले ऐप में। लाइन बहुत बारीक आवाज़ में चलती है, जो ज़्यादातर बड़ों को सुनाई नहीं देती; पट्टियाँ बताती हैं कि यह चल रही है। बच्चे और पालतू जानवर इसे सुन सकते हैं: फ़ोन सबसे 1 मीटर दूर रखें।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'], only: 'phone' }),
    s('Voice volume', { k: 'stepper', label: 'Voice volume', from: '20%', to: '25%' }, w(
      'In the part named “Volume of each sound”. Minus and plus set the voice, your own recordings and the background sound, each by itself.',
      '“ਹਰ ਆਵਾਜ਼ ਦੀ ਉੱਚਾਈ” ਵਾਲੇ ਭਾਗ ਵਿੱਚ। ਮਾਈਨਸ ਅਤੇ ਪਲੱਸ ਦੇ ਬਟਨ ਆਵਾਜ਼, ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਪਿੱਛੇ ਦੀ ਧੁਨ ਵੱਖ-ਵੱਖ ਬਦਲਦੇ ਹਨ।',
      '“हर आवाज़ की ऊँचाई” वाले हिस्से में। माइनस और प्लस के बटन आवाज़, आपकी रिकॉर्डिंग और पीछे का साउंड अलग-अलग बदलते हैं।'), { at: 'middle', on: ['bg_voice', 'affirm_everywhere'] }),
    s(w('Help', 'ਮਦਦ', 'मदद'), { k: 'rows', items: [w('Help', 'ਮਦਦ', 'मदद')], icon: 'help-circle' }, w(
      'Answers in plain words about what this does and how to stop it.',
      'ਇਹ ਕੀ ਕਰਦਾ ਹੈ ਅਤੇ ਕਿਵੇਂ ਬੰਦ ਕਰਨਾ ਹੈ, ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ।',
      'यह क्या करता है और कैसे बंद करना है, आसान शब्दों में।'), { at: 'end', on: ['bg_voice', 'affirm_everywhere'] }),
    s(w('Run all day', 'ਸਾਰਾ ਦਿਨ ਚਲਾਓ', 'पूरे दिन चलाएँ'), { k: 'switch', label: w('Run all day', 'ਸਾਰਾ ਦਿਨ ਚਲਾਓ', 'पूरे दिन चलाएँ') }, w(
      'On an Android phone it can go on all day, or only in the hours you choose. You can also have it stop when the battery is low.',
      'ਐਂਡਰਾਇਡ ਫ਼ੋਨ ’ਤੇ ਇਹ ਸਾਰਾ ਦਿਨ ਚੱਲ ਸਕਦਾ ਹੈ, ਜਾਂ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਚੁਣੇ ਘੰਟਿਆਂ ਵਿੱਚ। ਬੈਟਰੀ ਘੱਟ ਹੋਣ ’ਤੇ ਬੰਦ ਹੋਣਾ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ।',
      'एंड्रॉइड फ़ोन पर यह पूरे दिन चल सकता है, या सिर्फ़ आपके चुने घंटों में। बैटरी कम होने पर बंद होना भी चुन सकते हैं।'), { at: 'end', on: ['bg_voice', 'affirm_everywhere'], only: 'phone' }),
  ]),

  guide('affirmations/background', 'Positive affirmations', 'eye', w(
    'Kind words come and go faintly behind some pages of the app, never where there is Gurbani.',
    'ਚੰਗੇ ਸ਼ਬਦ ਐਪ ਦੇ ਕੁਝ ਪੇਜਾਂ ਪਿੱਛੇ ਹਲਕੇ-ਹਲਕੇ ਆਉਂਦੇ ਜਾਂਦੇ ਹਨ, ਜਿੱਥੇ ਗੁਰਬਾਣੀ ਹੋਵੇ ਉੱਥੇ ਕਦੇ ਨਹੀਂ।',
    'अच्छे शब्द ऐप के कुछ पेजों के पीछे हल्के-हल्के आते-जाते हैं, जहाँ गुरबाणी हो वहाँ कभी नहीं।'), [
    s(w('Show positive affirmations', 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ ਦਿਖਾਓ', 'पृष्ठभूमि के शब्द दिखाएँ'), { k: 'switch', label: w('Show positive affirmations', 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ ਦਿਖਾਓ', 'पृष्ठभूमि के शब्द दिखाएँ') }, w(
      'Turn it on to begin. The first time, a note about moving words comes: read it and press “I understand, start”.',
      'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ। ਪਹਿਲੀ ਵਾਰ ਹਿਲਦੇ ਸ਼ਬਦਾਂ ਬਾਰੇ ਨੋਟ ਆਉਂਦਾ ਹੈ: ਪੜ੍ਹੋ ਅਤੇ “ਮੈਂ ਸਮਝ ਗਿਆ/ਗਈ, ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ।',
      'शुरू करने के लिए इसे चालू करें। पहली बार हिलते शब्दों के बारे में नोट आता है: पढ़ें और “मैं समझ गया/गई, शुरू करें” दबाएँ।'), { at: 'top', on: ['affirm_everywhere'] }),
    s(w('Pause affirmations', 'ਸ਼ਬਦ ਰੋਕੋ', 'शब्द रोकें'), { k: 'switch', label: w('Pause affirmations', 'ਸ਼ਬਦ ਰੋਕੋ', 'शब्द रोकें') }, w(
      'Stops the words at once for a while. Turn it off again and they go on.',
      'ਸ਼ਬਦ ਉਸੇ ਵੇਲੇ ਕੁਝ ਦੇਰ ਲਈ ਰੋਕਦਾ ਹੈ। ਫਿਰ ਬੰਦ ਕਰੋ, ਸ਼ਬਦ ਮੁੜ ਚੱਲ ਪੈਂਦੇ ਹਨ।',
      'शब्द उसी समय कुछ देर के लिए रोकता है। फिर बंद करें, शब्द दोबारा चल पड़ते हैं।'), { at: 'top', on: ['affirm_everywhere'] }),
    s(w('Which words', 'ਕਿਹੜੇ ਸ਼ਬਦ', 'कौन से शब्द'), { k: 'dropdown', label: w('Which words', 'ਕਿਹੜੇ ਸ਼ਬਦ', 'कौन से शब्द'), items: [w('The Sangat Saathi list', 'ਸੰਗਤ ਸਾਥੀ ਦੀ ਸੂਚੀ', 'संगत साथी की सूची'), 'Calm', w('My own list', 'ਮੇਰੀ ਆਪਣੀ ਲਿਸਟ', 'मेरी अपनी लिस्ट')], pick: 1 }, w(
      'Choose the words: the Sangat Saathi list, a ready theme or a list you wrote yourself.',
      'ਸ਼ਬਦ ਚੁਣੋ: ਸੰਗਤ ਸਾਥੀ ਦੀ ਲਿਸਟ, ਕੋਈ ਤਿਆਰ ਟੌਪਿਕ ਜਾਂ ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਖੀ ਲਿਸਟ।',
      'शब्द चुनें: संगत साथी की लिस्ट, कोई तैयार टॉपिक या आपकी अपनी लिखी लिस्ट।'), { at: 'middle', on: ['affirm_everywhere', 'affirm_edit'] }),
    s('Speed', { k: 'dropdown', label: 'Speed', items: ['Slow', w('Normal', 'ਆਮ', 'सामान्य'), 'Quick'], pick: 0 }, w(
      'Choose how often a new line comes. Even the quick one waits at least 4 seconds.',
      'ਚੁਣੋ ਕਿ ਨਵੀਂ ਲਾਈਨ ਕਿੰਨੀ ਛੇਤੀ ਆਵੇ। ਤੇਜ਼ ਵਿੱਚ ਵੀ ਘੱਟੋ-ਘੱਟ 4 ਸਕਿੰਟ ਲੱਗਦੇ ਹਨ।',
      'चुनें कि नई लाइन कितनी जल्दी आए। तेज़ में भी कम से कम 4 सेकंड लगते हैं।'), { at: 'middle', on: ['affirm_everywhere'] }),
    s(w('Where on the screen', 'ਸਕਰੀਨ ਤੇ ਕਿੱਥੇ', 'स्क्रीन पर कहाँ'), { k: 'dropdown', label: w('Where on the screen', 'ਸਕਰੀਨ ਤੇ ਕਿੱਥੇ', 'स्क्रीन पर कहाँ'), items: PLACES, pick: 2 }, w(
      'Choose higher, middle or lower on the screen.',
      'ਸਕਰੀਨ ’ਤੇ ਉੱਪਰ, ਵਿਚਕਾਰ ਜਾਂ ਹੇਠਾਂ ਚੁਣੋ।',
      'स्क्रीन पर ऊपर, बीच में या नीचे चुनें।'), { at: 'middle', on: ['affirm_everywhere', 'affirm_edit'] }),
    s(w('Text size', 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', 'अक्षरों का आकार'), { k: 'dropdown', label: w('Text size', 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', 'अक्षरों का आकार'), items: [w('Small', 'ਛੋਟਾ', 'छोटा'), w('Medium', 'ਦਰਮਿਆਨਾ', 'मध्यम'), w('Large', 'ਵੱਡਾ', 'बड़ा')], pick: 2 }, w(
      'Choose small, medium or large words. “How faint”, just below, makes them lighter or clearer.',
      'ਛੋਟੇ, ਮੀਡੀਅਮ ਜਾਂ ਵੱਡੇ ਸ਼ਬਦ ਚੁਣੋ। ਹੇਠਾਂ “ਕਿੰਨੇ ਹਲਕੇ” ਉਨ੍ਹਾਂ ਨੂੰ ਹੋਰ ਹਲਕੇ ਜਾਂ ਸਾਫ਼ ਕਰਦਾ ਹੈ।',
      'छोटे, मीडियम या बड़े शब्द चुनें। नीचे “कितने हल्के” उन्हें और हल्का या साफ़ करता है।'), { at: 'middle', on: ['affirm_everywhere', 'affirm_edit'] }),
    s(OVER, { k: 'switch', label: OVER }, w(
      'Only on an Android phone. The phone asks for permission first. Then the words show over your other apps as well.',
      'ਸਿਰਫ਼ ਐਂਡਰਾਇਡ ਫ਼ੋਨ ’ਤੇ। ਫ਼ੋਨ ਪਹਿਲਾਂ ਇਜਾਜ਼ਤ ਮੰਗਦਾ ਹੈ। ਫਿਰ ਸ਼ਬਦ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਦਿਸਦੇ ਹਨ।',
      'सिर्फ़ एंड्रॉइड फ़ोन पर। फ़ोन पहले परमिशन माँगता है। फिर शब्द दूसरे ऐप के ऊपर भी दिखते हैं।'), { at: 'end', on: ['affirm_everywhere'], only: 'phone' }),
    s(w('Which list', 'ਕਿਹੜੀ ਸੂਚੀ', 'कौन सी सूची'), { k: 'dropdown', label: w('Which list', 'ਕਿਹੜੀ ਸੂਚੀ', 'कौन सी सूची'), items: ['All', 'Calm', 'Courage'], pick: 2 }, w(
      'With the Sangat Saathi list, choose one kind of words, or All.',
      'ਸੰਗਤ ਸਾਥੀ ਦੀ ਲਿਸਟ ਨਾਲ, ਇੱਕ ਕਿਸਮ ਦੇ ਸ਼ਬਦ ਚੁਣੋ, ਜਾਂ “ਸਭ”।',
      'संगत साथी की लिस्ट के साथ, एक टाइप के शब्द चुनें, या “सभी”।'), { at: 'end', on: ['affirm_everywhere'] }),
    s(w('Where the words show', 'ਸ਼ਬਦ ਕਿੱਥੇ ਦਿਖਦੇ ਹਨ', 'शब्द कहाँ दिखते हैं'), { k: 'rows', items: [w('Where the words show', 'ਸ਼ਬਦ ਕਿੱਥੇ ਦਿਖਦੇ ਹਨ', 'शब्द कहाँ दिखते हैं')], right: 'chevron-down' }, w(
      'Press here for a list of pages. Turn on the switch of a page where you do not want the words.',
      'ਪੇਜਾਂ ਦੀ ਲਿਸਟ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਜਿਸ ਪੇਜ ’ਤੇ ਸ਼ਬਦ ਨਹੀਂ ਚਾਹੀਦੇ, ਉਸਦਾ ਸਵਿੱਚ ਚਾਲੂ ਕਰੋ।',
      'पेजों की लिस्ट के लिए यहाँ दबाएँ। जिस पेज पर शब्द नहीं चाहिए, उसका स्विच चालू करें।'), { at: 'end', on: ['affirm_everywhere'] }),
  ]),

  guide('familytree', 'Family tree', 'git-network', w(
    'Write down your family, from the grandparents to the children. It stays only on this phone.',
    'ਦਾਦਾ-ਦਾਦੀ ਤੋਂ ਬੱਚਿਆਂ ਤੱਕ ਆਪਣਾ ਪਰਿਵਾਰ ਲਿਖੋ। ਇਹ ਸਿਰਫ਼ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ।',
    'दादा-दादी से बच्चों तक अपना परिवार लिखें। यह सिर्फ़ इसी फ़ोन में रहता है।'), [
    s(w('My family trees', 'ਮੇਰੇ ਪਰਿਵਾਰਕ ਰੁੱਖ', 'मेरे पारिवारिक वृक्ष'), { k: 'button', label: w('My family', 'ਮੇਰਾ ਪਰਿਵਾਰ', 'मेरा परिवार'), icon: 'git-network' }, w(
      'Your trees stand here. Press one to open it. You can have more than one, for example one for each side of the family.',
      'ਤੁਹਾਡੇ ਰੁੱਖ ਇੱਥੇ ਹਨ। ਖੋਲ੍ਹਣ ਲਈ ਦਬਾਓ। ਇੱਕ ਤੋਂ ਵੱਧ ਵੀ ਬਣਾ ਸਕਦੇ ਹੋ, ਜਿਵੇਂ ਨਾਨਕੇ ਅਤੇ ਦਾਦਕੇ।',
      'आपके फ़ैमिली ट्री यहाँ हैं। खोलने के लिए दबाएँ। एक से ज़्यादा भी बना सकते हैं, जैसे ननिहाल और ददिहाल।'), { at: 'top' }),
    s(w('Rename or delete', 'ਨਾਮ ਬਦਲੋ ਜਾਂ ਮਿਟਾਓ', 'नाम बदलें या हटाएँ'), { k: 'rows', items: [w('Rename or delete', 'ਨਾਮ ਬਦਲੋ ਜਾਂ ਮਿਟਾਓ', 'नाम बदलें या हटाएँ')], right: 'chevron-down' }, w(
      'Under each tree. Give it a new name, or delete it. The app asks first, and you can bring it back right after.',
      'ਹਰ ਰੁੱਖ ਹੇਠਾਂ। ਨਵਾਂ ਨਾਮ ਦਿਓ, ਜਾਂ ਮਿਟਾਓ। ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ, ਅਤੇ ਉਸੇ ਵੇਲੇ ਵਾਪਸ ਵੀ ਲਿਆ ਸਕਦੇ ਹੋ।',
      'हर ट्री के नीचे। नया नाम दें, या हटाएँ। ऐप पहले पूछता है, और उसी समय वापस भी ला सकते हैं।'), { at: 'top' }),
    s(w('Start a new tree', 'ਨਵਾਂ ਰੁੱਖ ਸ਼ੁਰੂ ਕਰੋ', 'नया वृक्ष शुरू करें'), { k: 'form', fields: [NAME, w('Man or woman', 'ਆਦਮੀ ਜਾਂ ਔਰਤ', 'पुरुष या महिला')], send: w('Create tree', 'ਰੁੱਖ ਬਣਾਓ', 'वृक्ष बनाएँ') }, w(
      'Begin with yourself or a grandparent. Write the name and press “Create tree”. You add the others after that.',
      'ਆਪਣੇ ਆਪ ਤੋਂ ਜਾਂ ਦਾਦਾ-ਦਾਦੀ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਨਾਮ ਲਿਖੋ ਅਤੇ “ਰੁੱਖ ਬਣਾਓ” ਦਬਾਓ। ਬਾਕੀ ਸਭ ਉਸ ਤੋਂ ਬਾਅਦ ਜੋੜੋ।',
      'ख़ुद से या दादा-दादी से शुरू करें। नाम लिखें और “वृक्ष बनाएँ” दबाएँ। बाकी सब उसके बाद जोड़ें।'), { at: 'middle' }),
    s(w('Open a saved copy', 'ਸੰਭਾਲੀ ਕਾਪੀ ਖੋਲ੍ਹੋ', 'सहेजी कॉपी खोलें'), { k: 'button', icon: 'folder-open', tone: 'ghost' }, w(
      'Under “More options”. If you or a relative saved a tree as a file, open that file here.',
      '“ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਜੇ ਤੁਸੀਂ ਜਾਂ ਕਿਸੇ ਰਿਸ਼ਤੇਦਾਰ ਨੇ ਰੁੱਖ ਨੂੰ ਫ਼ਾਈਲ ਬਣਾ ਕੇ ਸੇਵ ਕੀਤਾ ਹੈ, ਤਾਂ ਉਹ ਫ਼ਾਈਲ ਇੱਥੇ ਖੋਲ੍ਹੋ।',
      '“और विकल्प” के नीचे। अगर आपने या किसी रिश्तेदार ने ट्री को फ़ाइल बनाकर सेव किया है, तो वह फ़ाइल यहाँ खोलें।'), { at: 'end' }),
    s(w('Easier to see', 'ਦੇਖਣ ਵਿੱਚ ਆਸਾਨ', 'देखने में आसान'), { k: 'switch', label: w('Large text', 'ਵੱਡੇ ਅੱਖਰ', 'बड़े अक्षर') }, w(
      'Also under “More options”. One switch makes names and buttons bigger, the other makes the letters and lines darker.',
      'ਇਹ ਵੀ “ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਇੱਕ ਸਵਿੱਚ ਨਾਮ ਅਤੇ ਬਟਨ ਵੱਡੇ ਕਰਦਾ ਹੈ, ਦੂਜਾ ਅੱਖਰ ਅਤੇ ਲਾਈਨਾਂ ਗੂੜ੍ਹੀਆਂ।',
      'यह भी “और विकल्प” के नीचे। एक स्विच नाम और बटन बड़े करता है, दूसरा अक्षर और लाइनें गहरी।'), { at: 'end' }),
  ]),

  guide('familytree/tree', w('Your tree', 'ਤੁਹਾਡਾ ਰੁੱਖ', 'आपका वृक्ष'), 'git-network', w(
    'The whole family, one generation under another. Under each name is the relation.',
    'ਪੂਰਾ ਪਰਿਵਾਰ, ਪੀੜ੍ਹੀ ਹੇਠਾਂ ਪੀੜ੍ਹੀ। ਹਰ ਨਾਮ ਹੇਠਾਂ ਰਿਸ਼ਤਾ ਲਿਖਿਆ ਹੈ।',
    'पूरा परिवार, पीढ़ी के नीचे पीढ़ी। हर नाम के नीचे रिश्ता लिखा है।'), [
    s(w('Press a person', 'ਕਿਸੇ ਵਿਅਕਤੀ ਨੂੰ ਦਬਾਓ', 'किसी व्यक्ति को दबाएँ'), { k: 'tree' }, w(
      'Press a person to see more about them, and to add their father, mother, husband, wife or children.',
      'ਕਿਸੇ ਨੂੰ ਦਬਾ ਕੇ ਉਸ ਬਾਰੇ ਹੋਰ ਵੇਖੋ, ਅਤੇ ਉਸਦੇ ਪਿਤਾ, ਮਾਤਾ, ਪਤੀ, ਪਤਨੀ ਜਾਂ ਬੱਚੇ ਜੋੜੋ।',
      'किसी को दबाकर उनके बारे में और देखें, और उनके पिता, माता, पति, पत्नी या बच्चे जोड़ें।'), { at: 'middle' }),
    s(w('Bigger', 'ਵੱਡਾ', 'बड़ा'), { k: 'pills', items: [w('Smaller', 'ਛੋਟਾ', 'छोटा'), w('Bigger', 'ਵੱਡਾ', 'बड़ा')], pick: 1 }, w(
      'Make the tree bigger or smaller with these buttons, or with two fingers. Move it sideways with one finger.',
      'ਇਨ੍ਹਾਂ ਬਟਨਾਂ ਨਾਲ, ਜਾਂ ਦੋ ਉਂਗਲਾਂ ਨਾਲ ਰੁੱਖ ਵੱਡਾ ਜਾਂ ਛੋਟਾ ਕਰੋ। ਇੱਕ ਉਂਗਲ ਨਾਲ ਪਾਸੇ ਵੱਲ ਖਿਸਕਾਓ।',
      'इन बटनों से, या दो उँगलियों से ट्री बड़ा या छोटा करें। एक उँगली से बगल में खिसकाएँ।'), { at: 'top' }),
    s(w('Hide', 'ਲੁਕਾਓ', 'छिपाएँ'), { k: 'button', tone: 'ghost', icon: 'chevron-up' }, w(
      'Under a person with children. It hides that branch, so the tree is easier to see. Press there again to show it.',
      'ਬੱਚਿਆਂ ਵਾਲੇ ਕਿਸੇ ਨਾਮ ਹੇਠਾਂ। ਇਹ ਉਹ ਹਿੱਸਾ ਲੁਕਾਉਂਦਾ ਹੈ, ਰੁੱਖ ਵੇਖਣਾ ਸੌਖਾ ਹੁੰਦਾ ਹੈ। ਮੁੜ ਦਿਖਾਉਣ ਲਈ ਉੱਥੇ ਫਿਰ ਦਬਾਓ।',
      'बच्चों वाले किसी नाम के नीचे। यह वह हिस्सा छिपाता है, ट्री देखना आसान होता है। फिर दिखाने के लिए वहीं दोबारा दबाएँ।'), { at: 'middle' }),
    s(w('Show everyone', 'ਸਾਰੇ ਦਿਖਾਓ', 'सबको दिखाएँ'), { k: 'pills', items: [w('Hide big branches', 'ਵੱਡੀਆਂ ਸ਼ਾਖਾਵਾਂ ਲੁਕਾਓ', 'बड़ी शाखाएँ छिपाएँ'), w('Show everyone', 'ਸਾਰੇ ਦਿਖਾਓ', 'सबको दिखाएँ')], pick: 1 }, w(
      'In a big family one press hides the large branches, and another shows everyone again.',
      'ਵੱਡੇ ਪਰਿਵਾਰ ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਬਾਉਣ ’ਤੇ ਵੱਡੇ ਹਿੱਸੇ ਲੁਕਦੇ ਹਨ, ਫਿਰ ਦਬਾਉਣ ’ਤੇ ਸਾਰੇ ਦਿਸਦੇ ਹਨ।',
      'बड़े परिवार में एक बार दबाने पर बड़े हिस्से छिपते हैं, फिर दबाने पर सब दिखते हैं।'), { at: 'top' }),
    s(w('Search by name', 'ਨਾਮ ਨਾਲ ਲੱਭੋ', 'नाम से खोजें'), { k: 'search', typed: 'Harpreet', found: [w('Harpreet', 'ਹਰਪ੍ਰੀਤ', 'हरप्रीत')] }, w(
      'When there are more than six people, a box comes at the top. Type a name, a nickname or a village.',
      'ਛੇ ਤੋਂ ਵੱਧ ਜੀਅ ਹੋਣ ’ਤੇ ਉੱਪਰ ਇੱਕ ਡੱਬਾ ਆ ਜਾਂਦਾ ਹੈ। ਨਾਮ, ਨਿਕਨੇਮ ਜਾਂ ਪਿੰਡ ਲਿਖੋ।',
      'छह से ज़्यादा लोग होने पर ऊपर एक डिब्बा आ जाता है। नाम, निकनेम या गाँव लिखें।'), { at: 'top' }),
    s(w('Save a copy as a file', 'ਕਾਪੀ ਫ਼ਾਈਲ ਵਜੋਂ ਸੰਭਾਲੋ', 'कॉपी फ़ाइल के रूप में सहेजें'), { k: 'button', icon: 'save' }, w(
      'Press “Save or print”, then this. Keep the file safe or send it to your family. The photos are not in it.',
      '“ਸੰਭਾਲੋ ਜਾਂ ਛਾਪੋ” ਦਬਾਓ, ਫਿਰ ਇਹ। ਫ਼ਾਈਲ ਸੰਭਾਲ ਕੇ ਰੱਖੋ ਜਾਂ ਪਰਿਵਾਰ ਨੂੰ ਭੇਜੋ। ਇਸ ਵਿੱਚ ਫ਼ੋਟੋਆਂ ਨਹੀਂ ਹੁੰਦੀਆਂ।',
      '“सहेजें या प्रिंट करें” दबाएँ, फिर यह। फ़ाइल सँभालकर रखें या परिवार को भेजें। इसमें फ़ोटो नहीं होतीं।'), { at: 'top' }),
    s(w('Print or save as PDF', 'ਛਾਪੋ ਜਾਂ PDF ਵਜੋਂ ਸੰਭਾਲੋ', 'प्रिंट करें या PDF के रूप में सहेजें'), { k: 'button', icon: 'print' }, w(
      'Beside it: a page with every generation, to print or keep. A switch below lets you add the phone numbers.',
      'ਇਸਦੇ ਨਾਲ: ਹਰ ਪੀੜ੍ਹੀ ਵਾਲਾ ਪੇਜ, ਛਾਪਣ ਜਾਂ ਰੱਖਣ ਲਈ। ਹੇਠਲੇ ਸਵਿੱਚ ਨਾਲ ਫ਼ੋਨ ਨੰਬਰ ਵੀ ਜੋੜ ਸਕਦੇ ਹੋ।',
      'इसके पास: हर पीढ़ी वाला पेज, प्रिंट करने या रखने के लिए। नीचे के स्विच से फ़ोन नंबर भी जोड़ सकते हैं।'), { at: 'top' }),
  ]),

  guide('familytree/person', w('One person', 'ਇੱਕ ਜੀਅ', 'एक व्यक्ति'), 'person', w(
    'Everything about one person of your family, and what you call them.',
    'ਪਰਿਵਾਰ ਦੇ ਇੱਕ ਜੀਅ ਬਾਰੇ ਸਭ ਕੁਝ, ਅਤੇ ਤੁਹਾਡਾ ਉਨ੍ਹਾਂ ਨਾਲ ਰਿਸ਼ਤਾ।',
    'परिवार के एक सदस्य के बारे में सब कुछ, और आपका उनसे रिश्ता।'), [
    s(w('Change name or details', 'ਨਾਮ ਜਾਂ ਵੇਰਵਾ ਬਦਲੋ', 'नाम या विवरण बदलें'), { k: 'button', icon: 'create', tone: 'ghost' }, w(
      'Correct the name, or add the birth year, village, phone number and a photo.',
      'ਨਾਮ ਠੀਕ ਕਰੋ, ਜਾਂ ਜਨਮ ਦਾ ਸਾਲ, ਪਿੰਡ, ਫ਼ੋਨ ਨੰਬਰ ਅਤੇ ਫ਼ੋਟੋ ਜੋੜੋ।',
      'नाम ठीक करें, या जन्म का साल, गाँव, फ़ोन नंबर और फ़ोटो जोड़ें।'), { at: 'top' }),
    s(w('Add to the family', 'ਪਰਿਵਾਰ ਵਿੱਚ ਜੋੜੋ', 'परिवार में जोड़ें'), { k: 'tiles', items: [['man', w('Add son', 'ਪੁੱਤਰ ਜੋੜੋ', 'बेटा जोड़ें')], ['woman', w('Add daughter', 'ਧੀ ਜੋੜੋ', 'बेटी जोड़ें')], ['heart', w('Add husband or wife', 'ਪਤੀ ਜਾਂ ਪਤਨੀ ਜੋੜੋ', 'पति या पत्नी जोड़ें')], ['arrow-up', w('Add father', 'ਪਿਤਾ ਜੋੜੋ', 'पिता जोड़ें')], ['arrow-up', w('Add mother', 'ਮਾਤਾ ਜੋੜੋ', 'माता जोड़ें')], ['people', w('Add brother', 'ਭਰਾ ਜੋੜੋ', 'भाई जोड़ें')]], pick: 1 }, w(
      'Press who you want to add: son, daughter, husband or wife, father, mother, brother or sister. The app puts them in the right place.',
      'ਜਿਸ ਨੂੰ ਜੋੜਨਾ ਹੈ ਉਹ ਦਬਾਓ: ਪੁੱਤਰ, ਧੀ, ਪਤੀ ਜਾਂ ਪਤਨੀ, ਪਿਤਾ, ਮਾਤਾ, ਭਰਾ ਜਾਂ ਭੈਣ। ਐਪ ਉਨ੍ਹਾਂ ਨੂੰ ਸਹੀ ਥਾਂ ਰੱਖਦੀ ਹੈ।',
      'जिसे जोड़ना है वह दबाएँ: बेटा, बेटी, पति या पत्नी, पिता, माता, भाई या बहन। ऐप उन्हें सही जगह रखता है।'), { at: 'middle' }),
    s(w('Family', 'ਪਰਿਵਾਰ', 'परिवार'), { k: 'rows', items: [w('Parents', 'ਮਾਪੇ', 'माता-पिता'), w('Husband or wife', 'ਪਤੀ ਜਾਂ ਪਤਨੀ', 'पति या पत्नी'), w('Children', 'ਬੱਚੇ', 'बच्चे'), w('Brothers and sisters', 'ਭੈਣ-ਭਰਾ', 'भाई-बहन')], icon: 'person' }, w(
      'The parents, husband or wife, children, brothers and sisters. Press a name to go to that person.',
      'ਮਾਪੇ, ਪਤੀ ਜਾਂ ਪਤਨੀ, ਬੱਚੇ ਅਤੇ ਭੈਣ-ਭਰਾ। ਉਸ ’ਤੇ ਜਾਣ ਲਈ ਨਾਮ ਦਬਾਓ।',
      'माता-पिता, पति या पत्नी, बच्चे और भाई-बहन। उस पर जाने के लिए नाम दबाएँ।'), { at: 'middle' }),
    s(w('Unlink', 'ਜੋੜ ਤੋੜੋ', 'जोड़ हटाएँ'), { k: 'icon', icon: 'unlink' }, w(
      'Linked to the wrong parent or partner? Press this beside the name. Both people stay in the tree, and Undo puts the link back.',
      'ਗ਼ਲਤ ਮਾਪਿਆਂ ਜਾਂ ਜੀਵਨ ਸਾਥੀ ਨਾਲ ਜੁੜ ਗਿਆ? ਨਾਮ ਨਾਲ ਇਹ ਦਬਾਓ। ਦੋਵੇਂ ਰੁੱਖ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ, ਅਤੇ “ਵਾਪਸ ਲਿਆਓ” ਮੁੜ ਜੋੜਦਾ ਹੈ।',
      'ग़लत माता-पिता या जीवनसाथी से जुड़ गया? नाम के पास यह दबाएँ। दोनों ट्री में रहते हैं, और “वापस लाएँ” फिर जोड़ता है।'), { at: 'middle' }),
    s(w('Notes', 'ਨੋਟ', 'नोट'), { k: 'form', fields: [w('Date or year', 'ਤਾਰੀਖ਼ ਜਾਂ ਸਾਲ', 'तारीख़ या साल'), w('What happened', 'ਕੀ ਹੋਇਆ', 'क्या हुआ')], send: w('Add note', 'ਨੋਟ ਜੋੜੋ', 'नोट जोड़ें') }, w(
      'Write a memory with its date, like a visit or a wedding, and press “Add note”. The bin beside a note deletes it.',
      'ਕੋਈ ਯਾਦ ਤਾਰੀਖ਼ ਨਾਲ ਲਿਖੋ, ਜਿਵੇਂ ਮੁਲਾਕਾਤ ਜਾਂ ਵਿਆਹ, ਅਤੇ “ਨੋਟ ਜੋੜੋ” ਦਬਾਓ। ਨੋਟ ਨਾਲ ਵਾਲਾ ਕੂੜੇਦਾਨ ਉਸਨੂੰ ਮਿਟਾਉਂਦਾ ਹੈ।',
      'कोई याद तारीख़ के साथ लिखें, जैसे मुलाक़ात या शादी, और “नोट जोड़ें” दबाएँ। नोट के पास का कूड़ेदान उसे हटाता है।'), { at: 'end' }),
    s(w('Start the tree from this person', 'ਰੁੱਖ ਇਸ ਵਿਅਕਤੀ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ', 'वृक्ष इस व्यक्ति से शुरू करें'), { k: 'button', icon: 'git-network', tone: 'ghost' }, w(
      'Under “More options”. The tree is drawn again with this person at its beginning.',
      '“ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਰੁੱਖ ਮੁੜ ਬਣਦਾ ਹੈ ਅਤੇ ਇਹ ਵਿਅਕਤੀ ਉਸਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਹੁੰਦਾ ਹੈ।',
      '“और विकल्प” के नीचे। ट्री फिर से बनता है और यह व्यक्ति उसकी शुरुआत में होता है।'), { at: 'end' }),
    s(w('Name the relations from this person', 'ਰਿਸ਼ਤੇ ਇਸ ਵਿਅਕਤੀ ਵੱਲੋਂ ਲਿਖੋ', 'रिश्ते इस व्यक्ति की ओर से लिखें'), { k: 'button', icon: 'eye', tone: 'ghost' }, w(
      'Also there. Every relation is then written as this person would say it, so a child can see their own nana and dadi.',
      'ਇਹ ਵੀ ਉੱਥੇ ਹੀ। ਫਿਰ ਹਰ ਰਿਸ਼ਤਾ ਉਵੇਂ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ ਜਿਵੇਂ ਇਹ ਵਿਅਕਤੀ ਕਹੇਗਾ, ਤਾਂ ਜੋ ਬੱਚਾ ਆਪਣੇ ਨਾਨਾ ਅਤੇ ਦਾਦੀ ਵੇਖ ਸਕੇ।',
      'यह भी वहीं। फिर हर रिश्ता वैसे लिखा जाता है जैसे यह व्यक्ति कहेगा, ताकि बच्चा अपने नाना और दादी देख सके।'), { at: 'end' }),
    s(w('Remove from tree', 'ਰੁੱਖ ਵਿੱਚੋਂ ਹਟਾਓ', 'वृक्ष से हटाएँ'), { k: 'button', icon: 'trash', tone: 'ghost' }, w(
      'Takes this person out. Their children stay. The app asks first, and right after you can still bring the person back.',
      'ਇਸ ਵਿਅਕਤੀ ਨੂੰ ਹਟਾਉਂਦਾ ਹੈ। ਬੱਚੇ ਰੁੱਖ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ। ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ, ਅਤੇ ਉਸੇ ਵੇਲੇ ਵਾਪਸ ਵੀ ਲਿਆ ਸਕਦੇ ਹੋ।',
      'इस व्यक्ति को हटाता है। बच्चे ट्री में रहते हैं। ऐप पहले पूछता है, और उसी समय वापस भी ला सकते हैं।'), { at: 'end' }),
  ]),

  guide('familytree/edit', w('Add or change a person', 'ਵਿਅਕਤੀ ਜੋੜੋ ਜਾਂ ਬਦਲੋ', 'व्यक्ति जोड़ें या बदलें'), 'person-add', w(
    'Write about one person here. Only the name is needed. The rest can come later.',
    'ਇੱਥੇ ਪਰਿਵਾਰ ਦੇ ਇੱਕ ਜੀਅ ਬਾਰੇ ਲਿਖੋ। ਸਿਰਫ਼ ਨਾਮ ਜ਼ਰੂਰੀ ਹੈ। ਬਾਕੀ ਬਾਅਦ ਵਿੱਚ ਲਿਖ ਸਕਦੇ ਹੋ।',
    'यहाँ एक व्यक्ति के बारे में लिखें। सिर्फ़ नाम ज़रूरी है। बाकी बाद में लिख सकते हैं।'), [
    s(NAME, { k: 'form', fields: [NAME], send: 'Save' }, w(
      'Type the name and press Save. The person is now in the tree. Cancel goes back without saving.',
      'ਨਾਮ ਲਿਖੋ ਅਤੇ “ਸੰਭਾਲੋ” ਦਬਾਓ। ਹੁਣ ਉਹ ਰੁੱਖ ਵਿੱਚ ਹੈ। “ਰੱਦ ਕਰੋ” ਬਿਨਾਂ ਸੇਵ ਕੀਤੇ ਵਾਪਸ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'नाम लिखें और “सहेजें” दबाएँ। अब वे ट्री में हैं। “रद्द करें” बिना सेव किए वापस ले जाता है।'), { at: 'top' }),
    s(w('Man or woman', 'ਆਦਮੀ ਜਾਂ ਔਰਤ', 'पुरुष या महिला'), { k: 'pills', items: [w('Man', 'ਆਦਮੀ', 'पुरुष'), w('Woman', 'ਔਰਤ', 'महिला')], pick: 1 }, w(
      'Choose one, so that the app can give the right name of the relation, like chacha or bhua. For a son or a mother it is known already.',
      'ਇੱਕ ਚੁਣੋ, ਤਾਂ ਜੋ ਐਪ ਰਿਸ਼ਤੇ ਦਾ ਸਹੀ ਨਾਂ ਦੱਸ ਸਕੇ, ਜਿਵੇਂ ਚਾਚਾ ਜਾਂ ਭੂਆ। ਪੁੱਤਰ ਜਾਂ ਮਾਤਾ ਲਈ ਇਹ ਪਹਿਲਾਂ ਹੀ ਪਤਾ ਹੈ।',
      'एक चुनें, ताकि ऐप रिश्ते का सही नाम बता सके, जैसे चाचा या बुआ। बेटे या माता के लिए यह पहले से पता है।'), { at: 'top' }),
    s(w('Other parent', 'ਦੂਜਾ ਮਾਪਾ', 'दूसरे माता या पिता'), { k: 'pills', items: [w('Mother', 'ਮਾਤਾ', 'माता'), w('Not known', 'ਪਤਾ ਨਹੀਂ', 'पता नहीं')], pick: 0 }, w(
      'When you add a child, choose who the other parent is. The child then stands under both.',
      'ਬੱਚਾ ਜੋੜਦੇ ਸਮੇਂ ਚੁਣੋ ਕਿ ਦੂਜੇ ਮਾਤਾ ਜਾਂ ਪਿਤਾ ਕੌਣ ਹਨ। ਫਿਰ ਬੱਚਾ ਦੋਵਾਂ ਹੇਠਾਂ ਦਿਸਦਾ ਹੈ।',
      'बच्चा जोड़ते समय चुनें कि दूसरे माता या पिता कौन हैं। फिर बच्चा दोनों के नीचे दिखता है।'), { at: 'middle' }),
    s(w('Birth, village, phone, photo', 'ਜਨਮ, ਪਿੰਡ, ਫ਼ੋਨ, ਫ਼ੋਟੋ', 'जन्म, गाँव, फ़ोन, फ़ोटो'), { k: 'form', fields: [w('Nickname', 'ਉਪਨਾਮ', 'उपनाम'), w('Born', 'ਜਨਮ', 'जन्म'), w('Village or city', 'ਪਿੰਡ ਜਾਂ ਸ਼ਹਿਰ', 'गाँव या शहर')] }, w(
      'Press here to write more: the name in Gurmukhi, a nickname, the years of birth and death, the village and the phone number.',
      'ਹੋਰ ਲਿਖਣ ਲਈ ਇੱਥੇ ਦਬਾਓ: ਗੁਰਮੁਖੀ ਵਿੱਚ ਨਾਮ, ਨਿਕਨੇਮ, ਜਨਮ ਅਤੇ ਦੇਹਾਂਤ ਦਾ ਸਾਲ, ਪਿੰਡ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ।',
      'और लिखने के लिए यहाँ दबाएँ: गुरमुखी में नाम, निकनेम, जन्म और देहांत का साल, गाँव और फ़ोन नंबर।'), { at: 'middle' }),
    s(w('Choose a photo', 'ਫ਼ੋਟੋ ਚੁਣੋ', 'फ़ोटो चुनें'), { k: 'button', icon: 'image', tone: 'ghost' }, w(
      'In the same part. Choose a picture of the person. It stays on this phone only.',
      'ਉਸੇ ਭਾਗ ਵਿੱਚ। ਉਨ੍ਹਾਂ ਦੀ ਤਸਵੀਰ ਚੁਣੋ। ਇਹ ਸਿਰਫ਼ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ।',
      'उसी भाग में। उनकी तस्वीर चुनें। यह सिर्फ़ इसी फ़ोन में रहती है।'), { at: 'middle' }),
    s(w('Choose someone already in the tree', 'ਰੁੱਖ ਵਿੱਚ ਪਹਿਲਾਂ ਤੋਂ ਮੌਜੂਦ ਕਿਸੇ ਨੂੰ ਚੁਣੋ', 'वृक्ष में पहले से मौजूद किसी को चुनें'), { k: 'search', typed: 'Gurdev', found: [w('Gurdev', 'ਗੁਰਦੇਵ', 'गुरदेव')] }, w(
      'If the person is in the tree already, do not write them twice. Press here, find the name and press it.',
      'ਜੇ ਉਹ ਪਹਿਲਾਂ ਹੀ ਰੁੱਖ ਵਿੱਚ ਹਨ, ਤਾਂ ਦੁਬਾਰਾ ਨਾ ਲਿਖੋ। ਇੱਥੇ ਦਬਾਓ, ਨਾਮ ਲੱਭੋ ਅਤੇ ਉਸਨੂੰ ਦਬਾਓ।',
      'अगर वे पहले से ट्री में हैं, तो दोबारा न लिखें। यहाँ दबाएँ, नाम खोजें और उसे दबाएँ।'), { at: 'end' }),
  ]),
];
