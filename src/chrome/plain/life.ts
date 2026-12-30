// Plainer words for History, names, Kirat, Seva, Simran, affirmations and the rest (the ease-of-use pass of 27 Dec 2026), in Punjabi (Gurmukhi) and
// Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const LIFE_GROUPS: DraftGroup[] = [
  {
    where: 'app/(tabs)/simran.tsx', text: {
      'Tap the lamp to count': { pa: 'ਗਿਣਨ ਲਈ ਦੀਵੇ ਨੂੰ ਦਬਾਓ', hi: 'गिनने के लिए दीये को दबाएँ' },
      'Reach your goal today and the days are counted here.': { pa: 'ਅੱਜ ਟੀਚਾ ਪੂਰਾ ਕਰੋ, ਫਿਰ ਦਿਨ ਇੱਥੇ ਗਿਣੇ ਜਾਣਗੇ।', hi: 'आज लक्ष्य पूरा करें, फिर दिन यहाँ गिने जाएँगे।' },
      'Goal reached {n} day': { pa: '{n} ਦਿਨ ਟੀਚਾ ਪੂਰਾ ਹੋਇਆ', hi: '{n} दिन लक्ष्य पूरा हुआ' },
      'Goal reached {n} days in a row': { pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ ਟੀਚਾ ਪੂਰਾ ਹੋਇਆ', hi: 'लगातार {n} दिन लक्ष्य पूरा हुआ' },
      '{n} days in a row': { pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ', hi: 'लगातार {n} दिन' },
      'Malas today: {n}': { pa: 'ਅੱਜ ਦੀਆਂ ਮਾਲਾ: {n}', hi: 'आज की मालाएँ: {n}' },
      "Start today's count again from 0? It is {count} now.": { pa: 'ਅੱਜ ਦੀ ਗਿਣਤੀ ਮੁੜ 0 ਤੋਂ ਸ਼ੁਰੂ ਕਰਨੀ ਹੈ? ਹੁਣ ਇਹ {count} ਹੈ।', hi: 'आज की गिनती फिर 0 से शुरू करनी है? अभी यह {count} है।' },
      'Yes, start over': { pa: 'ਹਾਂ, ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ', hi: 'हाँ, फिर से शुरू करें' },
      "Today's count is 0 again.": { pa: 'ਅੱਜ ਦੀ ਗਿਣਤੀ ਮੁੜ 0 ਹੈ।', hi: 'आज की गिनती फिर 0 है।' },
      'Goal for each day': { pa: 'ਹਰ ਦਿਨ ਦਾ ਟੀਚਾ', hi: 'हर दिन का लक्ष्य' },
      'Other number': { pa: 'ਹੋਰ ਗਿਣਤੀ', hi: 'दूसरी संख्या' },
      'Other: {n}': { pa: 'ਹੋਰ: {n}', hi: 'दूसरी: {n}' },
      'Goal: other number': { pa: 'ਟੀਚਾ: ਹੋਰ ਗਿਣਤੀ', hi: 'लक्ष्य: दूसरी संख्या' },
      'Goal: other number, {n}': { pa: 'ਟੀਚਾ: ਹੋਰ ਗਿਣਤੀ, {n}', hi: 'लक्ष्य: दूसरी संख्या, {n}' },
      'Add your own words under the number': { pa: 'ਗਿਣਤੀ ਹੇਠਾਂ ਆਪਣੇ ਸ਼ਬਦ ਲਿਖੋ', hi: 'संख्या के नीचे अपने शब्द लिखें' },
    },
  },
  {
    where: 'src/simran/Timer.tsx', text: {
      'Sit for a set time': { pa: 'ਮਿੱਥੇ ਸਮੇਂ ਲਈ ਬੈਠੋ', hi: 'तय समय के लिए बैठें' },
      'Start the timer': { pa: 'ਸਮਾਂ ਸ਼ੁਰੂ ਕਰੋ', hi: 'समय शुरू करें' },
      'Go on': { pa: 'ਅੱਗੇ ਜਾਰੀ ਰੱਖੋ', hi: 'आगे जारी रखें' },
      'Start again from 0:00': { pa: 'ਮੁੜ 0:00 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ', hi: 'फिर 0:00 से शुरू करें' },
      'The time is 0 again.': { pa: 'ਸਮਾਂ ਮੁੜ 0 ਹੈ।', hi: 'समय फिर 0 है।' },
    },
  },
  {
    where: 'app/names.tsx', text: {
      'Saved names': { pa: 'ਸੰਭਾਲੇ ਨਾਮ', hi: 'सहेजे नाम' },
      'Saved names · {n}': { pa: 'ਸੰਭਾਲੇ ਨਾਮ · {n}', hi: 'सहेजे नाम · {n}' },
      'No saved names yet. Press the heart next to a name to keep it here.': { pa: 'ਅਜੇ ਕੋਈ ਨਾਮ ਨਹੀਂ ਸੰਭਾਲਿਆ। ਨਾਮ ਨੂੰ ਇੱਥੇ ਰੱਖਣ ਲਈ ਉਸ ਦੇ ਕੋਲ ਦਿਲ ਦਬਾਓ।', hi: 'अभी कोई नाम नहीं सहेजा। नाम को यहाँ रखने के लिए उसके पास दिल दबाएँ।' },
      'Share these names': { pa: 'ਇਹ ਨਾਮ ਸਾਂਝੇ ਕਰੋ', hi: 'ये नाम साझा करें' },
      '{name} was taken out.': { pa: '{name} ਨੂੰ ਹਟਾਇਆ ਗਿਆ।', hi: '{name} को हटाया गया।' },
      'Save {name}': { pa: '{name} ਨੂੰ ਸੰਭਾਲੋ', hi: '{name} को सहेजें' },
      'Take {name} out of Saved names': { pa: '{name} ਨੂੰ ਸੰਭਾਲੇ ਨਾਮਾਂ ਵਿੱਚੋਂ ਹਟਾਓ', hi: '{name} को सहेजे नामों से हटाएँ' },
      'Save this name': { pa: 'ਇਹ ਨਾਮ ਸੰਭਾਲੋ', hi: 'यह नाम सहेजें' },
      'Take out of Saved names': { pa: 'ਸੰਭਾਲੇ ਨਾਮਾਂ ਵਿੱਚੋਂ ਹਟਾਓ', hi: 'सहेजे नामों से हटाएँ' },
      'Boy or girl': { pa: 'ਮੁੰਡਾ ਜਾਂ ਕੁੜੀ', hi: 'लड़का या लड़की' },
      'Both': { pa: 'ਦੋਵੇਂ', hi: 'दोनों' },
      'Names for a boy or a girl': { pa: 'ਮੁੰਡੇ ਜਾਂ ਕੁੜੀ ਦੋਹਾਂ ਲਈ ਨਾਮ', hi: 'लड़के या लड़की दोनों के लिए नाम' },
      '{label} names, and names for both': { pa: '{label} ਦੇ ਨਾਮ, ਅਤੇ ਦੋਹਾਂ ਲਈ ਨਾਮ', hi: '{label} के नाम, और दोनों के लिए नाम' },
    },
  },
  {
    where: 'app/history.tsx, app/terms.tsx, app/guru/[id].tsx', text: {
      'Their lives, teachings and banis': { pa: 'ਉਨ੍ਹਾਂ ਦਾ ਜੀਵਨ, ਸਿੱਖਿਆ ਅਤੇ ਬਾਣੀਆਂ', hi: 'उनका जीवन, शिक्षा और बाणियाँ' },
      'Who they were, in a few lines each': { pa: 'ਉਹ ਕੌਣ ਸਨ, ਹਰ ਇੱਕ ਬਾਰੇ ਕੁਝ ਸਤਰਾਂ', hi: 'वे कौन थे, हर एक के बारे में कुछ पंक्तियाँ' },
      'In India and Pakistan, with their history': { pa: 'ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ ਵਿੱਚ, ਇਤਿਹਾਸ ਸਮੇਤ', hi: 'भारत और पाकिस्तान में, इतिहास सहित' },
      'Words you hear at the gurdwara, explained': { pa: 'ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਸੁਣੇ ਜਾਂਦੇ ਸ਼ਬਦ, ਅਰਥਾਂ ਸਮੇਤ', hi: 'गुरुद्वारे में सुने जाने वाले शब्द, अर्थ सहित' },
      '1 word': { pa: '1 ਸ਼ਬਦ', hi: '1 शब्द' },
      '{n} words': { pa: '{n} ਸ਼ਬਦ', hi: '{n} शब्द' },
      'Not every bani of Guru Sahib is listed here.': { pa: 'ਗੁਰੂ ਸਾਹਿਬ ਦੀਆਂ ਸਾਰੀਆਂ ਬਾਣੀਆਂ ਇੱਥੇ ਨਹੀਂ ਹਨ।', hi: 'गुरु साहिब की सभी बाणियाँ यहाँ नहीं हैं।' },
    },
  },
  {
    where: 'app/sakhis.tsx, app/sakhi/[id].tsx', text: {
      'Saved stories · {n}': { pa: 'ਸੰਭਾਲੀਆਂ ਸਾਖੀਆਂ · {n}', hi: 'सहेजी साखियाँ · {n}' },
      'Next story': { pa: 'ਅਗਲੀ ਸਾਖੀ', hi: 'अगली साखी' },
      'Previous story': { pa: 'ਪਿਛਲੀ ਸਾਖੀ', hi: 'पिछली साखी' },
    },
  },
  {
    where: 'src/news/logic.ts', text: {
      'Alerts and choices': { pa: 'ਸੂਚਨਾਵਾਂ ਅਤੇ ਚੋਣਾਂ', hi: 'सूचनाएँ और चुनाव' },
      'No headlines to show. Press Alerts and choices, and switch on more topics or papers.': { pa: 'ਦਿਖਾਉਣ ਲਈ ਕੋਈ ਸੁਰਖ਼ੀ ਨਹੀਂ। "ਸੂਚਨਾਵਾਂ ਅਤੇ ਚੋਣਾਂ" ਦਬਾਓ, ਅਤੇ ਹੋਰ ਵਿਸ਼ੇ ਜਾਂ ਅਖ਼ਬਾਰ ਚਾਲੂ ਕਰੋ।', hi: 'दिखाने के लिए कोई सुर्खी नहीं। "सूचनाएँ और चुनाव" दबाएँ, और ज़्यादा विषय या अख़बार चालू करें।' },
      'Papers': { pa: 'ਅਖ਼ਬਾਰ', hi: 'अख़बार' },
      'The headlines could not be loaded. Check the internet and try again.': { pa: 'ਸੁਰਖ਼ੀਆਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'सुर्खियाँ नहीं खुल सकीं। इंटरनेट देखें और फिर से कोशिश करें।' },
      'Leave out politics, crime and violence': { pa: 'ਰਾਜਨੀਤੀ, ਅਪਰਾਧ ਅਤੇ ਹਿੰਸਾ ਨਾ ਦਿਖਾਓ', hi: 'राजनीति, अपराध और हिंसा न दिखाएँ' },
      'News of Gurdwaras, Gurpurabs, seva, kirtan and the community stays. It goes by the words of the headline, so it can miss some.': { pa: 'ਗੁਰਦੁਆਰਿਆਂ, ਗੁਰਪੁਰਬਾਂ, ਸੇਵਾ, ਕੀਰਤਨ ਅਤੇ ਸੰਗਤ ਦੀਆਂ ਖ਼ਬਰਾਂ ਰਹਿੰਦੀਆਂ ਹਨ। ਇਹ ਸੁਰਖ਼ੀ ਦੇ ਸ਼ਬਦ ਵੇਖਦਾ ਹੈ, ਇਸ ਲਈ ਕੁਝ ਰਹਿ ਵੀ ਸਕਦੀਆਂ ਹਨ।', hi: 'गुरुद्वारों, गुरुपर्वों, सेवा, कीर्तन और संगत की ख़बरें रहती हैं। यह सुर्खी के शब्द देखता है, इसलिए कुछ छूट भी सकती हैं।' },
      '1 headline about politics or crime is left out.': { pa: 'ਰਾਜਨੀਤੀ ਜਾਂ ਅਪਰਾਧ ਬਾਰੇ 1 ਸੁਰਖ਼ੀ ਛੱਡੀ ਗਈ ਹੈ।', hi: 'राजनीति या अपराध के बारे में 1 सुर्खी छोड़ी गई है।' },
      '{n} headlines about politics or crime are left out.': { pa: 'ਰਾਜਨੀਤੀ ਜਾਂ ਅਪਰਾਧ ਬਾਰੇ {n} ਸੁਰਖ਼ੀਆਂ ਛੱਡੀਆਂ ਗਈਆਂ ਹਨ।', hi: 'राजनीति या अपराध के बारे में {n} सुर्खियाँ छोड़ी गई हैं।' },
      'Leave out politics and crime again': { pa: 'ਰਾਜਨੀਤੀ ਅਤੇ ਅਪਰਾਧ ਮੁੜ ਨਾ ਦਿਖਾਓ', hi: 'राजनीति और अपराध फिर न दिखाएँ' },
    },
  },
  {
    where: 'src/kirat/logic.ts', text: {
      'Find work or workers, a service, seva or a satsang.': { pa: 'ਕੰਮ ਜਾਂ ਕਾਮੇ, ਕੋਈ ਸਰਵਿਸ, ਸੇਵਾ ਜਾਂ ਸਤਸੰਗ ਲੱਭੋ।', hi: 'काम या काम करने वाले, कोई सर्विस, सेवा या सत्संग खोजें।' },
      'Every post is read before it is shown. There is no money in Kirat: no donations, payments or bookings.': { pa: 'ਹਰ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। ਕਿਰਤ ਵਿੱਚ ਪੈਸਿਆਂ ਦਾ ਕੰਮ ਨਹੀਂ: ਨਾ ਦਾਨ, ਨਾ ਭੁਗਤਾਨ, ਨਾ ਬੁਕਿੰਗ।', hi: 'हर पोस्ट दिखाने से पहले पढ़ी जाती है। किरत में पैसों का काम नहीं: न दान, न भुगतान, न बुकिंग।' },
      'Choose the city or kind': { pa: 'ਸ਼ਹਿਰ ਜਾਂ ਕਿਸਮ ਚੁਣੋ', hi: 'शहर या किस्म चुनें' },
      'Choose the city': { pa: 'ਸ਼ਹਿਰ ਚੁਣੋ', hi: 'शहर चुनें' },
      'Show': { pa: 'ਦਿਖਾਓ', hi: 'दिखाएँ' },
      'Try other words, or show all posts.': { pa: 'ਹੋਰ ਸ਼ਬਦ ਲਿਖੋ, ਜਾਂ ਸਾਰੀਆਂ ਪੋਸਟਾਂ ਦਿਖਾਓ।', hi: 'दूसरे शब्द लिखें, या सभी पोस्ट दिखाएँ।' },
      'Show all posts': { pa: 'ਸਾਰੀਆਂ ਪੋਸਟਾਂ ਦਿਖਾਓ', hi: 'सभी पोस्ट दिखाएँ' },
      'The posts could not be loaded. Check the internet and try again.': { pa: 'ਪੋਸਟਾਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'पोस्ट नहीं खुल सकीं। इंटरनेट देखें और फिर से कोशिश करें।' },
      'Day, month and year, for example 15-01-2027.': { pa: 'ਦਿਨ, ਮਹੀਨਾ ਤੇ ਸਾਲ, ਜਿਵੇਂ 15-01-2027।', hi: 'दिन, महीना और साल, जैसे 15-01-2027।' },
      'For example 6:30 pm.': { pa: 'ਜਿਵੇਂ ਸ਼ਾਮ 6:30।', hi: 'जैसे शाम 6:30।' },
      'Write the day, month and year, for example 15-01-2027.': { pa: 'ਦਿਨ, ਮਹੀਨਾ ਤੇ ਸਾਲ ਲਿਖੋ, ਜਿਵੇਂ 15-01-2027।', hi: 'दिन, महीना और साल लिखें, जैसे 15-01-2027।' },
      'Write the time with am or pm, for example 6:30 pm, or leave it empty.': { pa: 'ਸਮੇਂ ਨਾਲ ਸਵੇਰੇ ਜਾਂ ਸ਼ਾਮ ਲਿਖੋ, ਜਿਵੇਂ ਸ਼ਾਮ 6:30, ਜਾਂ ਖ਼ਾਲੀ ਛੱਡੋ।', hi: 'समय के साथ सुबह या शाम लिखें, जैसे शाम 6:30, या खाली छोड़ें।' },
      'Add photos or a video (optional)': { pa: 'ਤਸਵੀਰਾਂ ਜਾਂ ਵੀਡੀਓ ਪਾਓ (ਜੇ ਚਾਹੋ)', hi: 'तस्वीरें या वीडियो डालें (अगर चाहें)' },
      'Up to 4 photos, at most 3 MB each. They are shown once your post is approved. The place where a photo was taken is removed from it.': { pa: '4 ਤਸਵੀਰਾਂ ਤੱਕ, ਹਰ ਇੱਕ ਵੱਧ ਤੋਂ ਵੱਧ 3 MB। ਪੋਸਟ ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ ਇਹ ਦਿਸਦੀਆਂ ਹਨ। ਤਸਵੀਰ ਕਿੱਥੇ ਖਿੱਚੀ ਗਈ ਸੀ, ਇਹ ਉਸ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ।', hi: '4 तस्वीरों तक, हर एक ज़्यादा से ज़्यादा 3 MB। पोस्ट मंज़ूर होने के बाद ये दिखती हैं। तस्वीर कहाँ खींची गई थी, यह उसमें से हटा दिया जाता है।' },
      'One of these is enough: phone, WhatsApp or email. Anyone who opens your post can see it.': { pa: 'ਇਹਨਾਂ ਵਿੱਚੋਂ ਇੱਕ ਕਾਫ਼ੀ ਹੈ: ਫ਼ੋਨ, WhatsApp ਜਾਂ ਈਮੇਲ। ਜੋ ਵੀ ਤੁਹਾਡੀ ਪੋਸਟ ਖੋਲ੍ਹੇਗਾ, ਇਹ ਵੇਖ ਸਕੇਗਾ।', hi: 'इनमें से एक काफ़ी है: फ़ोन, WhatsApp या ईमेल। जो भी आपकी पोस्ट खोलेगा, इसे देख सकेगा।' },
      'Same as my phone number': { pa: 'ਮੇਰੇ ਫ਼ੋਨ ਨੰਬਰ ਵਾਲਾ ਹੀ', hi: 'मेरे फ़ोन नंबर वाला ही' },
      'Copy the number here, then paste it in your phone or WhatsApp.': { pa: 'ਨੰਬਰ ਇੱਥੋਂ ਕਾਪੀ ਕਰੋ, ਫਿਰ ਆਪਣੇ ਫ਼ੋਨ ਜਾਂ WhatsApp ਵਿੱਚ ਪੇਸਟ ਕਰੋ।', hi: 'नंबर यहाँ से कॉपी करें, फिर अपने फ़ोन या WhatsApp में पेस्ट करें।' },
      'You can change or delete a post only from the phone that sent it. If you remove the app or clear its data, open the post and use Report to ask for it to be taken down.': { pa: 'ਪੋਸਟ ਸਿਰਫ਼ ਉਸੇ ਫ਼ੋਨ ਤੋਂ ਬਦਲੀ ਜਾਂ ਮਿਟਾਈ ਜਾ ਸਕਦੀ ਹੈ ਜਿਸ ਤੋਂ ਭੇਜੀ ਸੀ। ਜੇ ਤੁਸੀਂ ਐਪ ਹਟਾ ਦਿਓ ਜਾਂ ਉਸ ਦਾ ਡਾਟਾ ਮਿਟਾ ਦਿਓ, ਤਾਂ ਪੋਸਟ ਖੋਲ੍ਹੋ ਅਤੇ "ਰਿਪੋਰਟ" ਰਾਹੀਂ ਇਸ ਨੂੰ ਹਟਾਉਣ ਲਈ ਕਹੋ।', hi: 'पोस्ट केवल उसी फ़ोन से बदली या मिटाई जा सकती है जिससे भेजी थी। यदि आप ऐप हटा दें या उसका डेटा मिटा दें, तो पोस्ट खोलें और "रिपोर्ट" से इसे हटाने के लिए कहें।' },
    },
  },
  {
    where: 'app/affirmations/list.tsx', text: {
      'The line was removed.': { pa: 'ਸਤਰ ਹਟਾ ਦਿੱਤੀ ਗਈ।', hi: 'पंक्ति हटा दी गई।' },
      'Your recording of this line goes too. Press the bin again to remove both.': { pa: 'ਇਸ ਸਤਰ ਦੀ ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ਵੀ ਹਟ ਜਾਵੇਗੀ। ਦੋਵੇਂ ਹਟਾਉਣ ਲਈ ਕੂੜੇਦਾਨ ਮੁੜ ਦਬਾਓ।', hi: 'इस पंक्ति की आपकी रिकॉर्डिंग भी हट जाएगी। दोनों हटाने के लिए कूड़ेदान फिर दबाएँ।' },
    },
  },
];
