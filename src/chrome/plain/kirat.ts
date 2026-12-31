// Kirat Kamai's drop-down and its forms, "I am hiring" and "I am looking for work" (31 Dec 2026), in Punjabi (Gurmukhi) and Hindi. The
// English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has NOT been read by a
// native speaker (docs/NATIVE-READER-LIST.md).
import type { DraftGroup } from '../shellStrings.ts';

export const KIRAT_GROUPS: DraftGroup[] = [
  {
    where: 'app/kirat/index.tsx (Kirat: the drop-down at the top)', text: {
      'What to see': { pa: 'ਕੀ ਵੇਖਣਾ ਹੈ', hi: 'क्या देखना है' },
    },
  },
  {
    where: 'src/kirat/logic.ts, FORMS (Post to Kirat: which form, and what each one asks)', text: {
      'Seva, satsang or ardas': { pa: 'ਸੇਵਾ, ਸਤਸੰਗ ਜਾਂ ਅਰਦਾਸ', hi: 'सेवा, सत्संग या अरदास' },
      'You need a worker, or someone to do a job for you.': { pa: 'ਤੁਹਾਨੂੰ ਕੰਮ ਕਰਨ ਵਾਲਾ ਚਾਹੀਦਾ ਹੈ, ਜਾਂ ਕਿਸੇ ਤੋਂ ਕੋਈ ਕੰਮ ਕਰਵਾਉਣਾ ਹੈ।', hi: 'आपको काम करने वाला चाहिए, या किसी से कोई काम करवाना है।' },
      'You want a job, or customers for your service or business.': { pa: 'ਤੁਹਾਨੂੰ ਨੌਕਰੀ ਚਾਹੀਦੀ ਹੈ, ਜਾਂ ਆਪਣੇ ਕੰਮ ਜਾਂ ਕਾਰੋਬਾਰ ਲਈ ਗਾਹਕ।', hi: 'आपको नौकरी चाहिए, या अपने काम या कारोबार के लिए ग्राहक।' },
      'Offer or ask for seva, tell of a satsang, or ask for an ardas.': { pa: 'ਸੇਵਾ ਕਰੋ ਜਾਂ ਮੰਗੋ, ਸਤਸੰਗ ਬਾਰੇ ਦੱਸੋ, ਜਾਂ ਅਰਦਾਸ ਲਈ ਬੇਨਤੀ ਕਰੋ।', hi: 'सेवा करें या माँगें, सत्संग के बारे में बताएँ, या अरदास के लिए विनती करें।' },
      'A worker for a job': { pa: 'ਨੌਕਰੀ ਲਈ ਕੰਮ ਕਰਨ ਵਾਲਾ', hi: 'नौकरी के लिए काम करने वाला' },
      'Someone to do a service for me': { pa: 'ਮੇਰਾ ਕੋਈ ਕੰਮ ਕਰ ਦੇਣ ਵਾਲਾ', hi: 'मेरा कोई काम कर देने वाला' },
      'A job': { pa: 'ਨੌਕਰੀ', hi: 'नौकरी' },
      'Customers for my service': { pa: 'ਮੇਰੇ ਕੰਮ ਲਈ ਗਾਹਕ', hi: 'मेरे काम के लिए ग्राहक' },
      'Customers for my business': { pa: 'ਮੇਰੇ ਕਾਰੋਬਾਰ ਲਈ ਗਾਹਕ', hi: 'मेरे कारोबार के लिए ग्राहक' },
      'What are you looking for?': { pa: 'ਤੁਹਾਨੂੰ ਕੀ ਚਾਹੀਦਾ ਹੈ?', hi: 'आपको क्या चाहिए?' },
      'I am looking for': { pa: 'ਮੈਨੂੰ ਚਾਹੀਦਾ ਹੈ', hi: 'मुझे चाहिए' },
    },
  },
  {
    where: 'src/kirat/logic.ts, workHints (Post to Kirat: the examples of each form)', text: {
      'For example: Cook needed, Truck driver needed.': { pa: 'ਜਿਵੇਂ: ਰਸੋਈਏ ਦੀ ਲੋੜ ਹੈ, ਟਰੱਕ ਡਰਾਈਵਰ ਦੀ ਲੋੜ ਹੈ।', hi: 'जैसे: रसोइए की ज़रूरत है, ट्रक ड्राइवर की ज़रूरत है।' },
      'What the work is, the hours, the pay, and what the person should know.': { pa: 'ਕੰਮ ਕੀ ਹੈ, ਕਿੰਨੇ ਵਜੇ ਤੋਂ ਕਿੰਨੇ ਵਜੇ ਤੱਕ, ਤਨਖ਼ਾਹ, ਅਤੇ ਕੀ-ਕੀ ਆਉਣਾ ਚਾਹੀਦਾ ਹੈ।', hi: 'काम क्या है, कितने बजे से कितने बजे तक, तनख़्वाह, और क्या-क्या आना चाहिए।' },
      'For example: Plumber needed, Suits to be stitched.': { pa: 'ਜਿਵੇਂ: ਪਲੰਬਰ ਚਾਹੀਦਾ ਹੈ, ਸੂਟ ਸਿਲਵਾਉਣੇ ਹਨ।', hi: 'जैसे: प्लंबर चाहिए, सूट सिलवाने हैं।' },
      'What you need done, where, and by when.': { pa: 'ਕਿਹੜਾ ਕੰਮ ਕਰਵਾਉਣਾ ਹੈ, ਕਿੱਥੇ, ਅਤੇ ਕਦੋਂ ਤੱਕ।', hi: 'कौन-सा काम करवाना है, कहाँ, और कब तक।' },
      'For example: Cook looking for work, Truck driver looking for work.': { pa: 'ਜਿਵੇਂ: ਰਸੋਈਏ ਨੂੰ ਕੰਮ ਚਾਹੀਦਾ ਹੈ, ਟਰੱਕ ਡਰਾਈਵਰ ਨੂੰ ਕੰਮ ਚਾਹੀਦਾ ਹੈ।', hi: 'जैसे: रसोइए को काम चाहिए, ट्रक ड्राइवर को काम चाहिए।' },
      'What work you can do, how long you have done it, and the hours you can work.': { pa: 'ਤੁਹਾਨੂੰ ਕਿਹੜਾ ਕੰਮ ਆਉਂਦਾ ਹੈ, ਕਿੰਨੇ ਸਾਲਾਂ ਤੋਂ ਕਰਦੇ ਹੋ, ਅਤੇ ਕਿਸ ਸਮੇਂ ਕੰਮ ਕਰ ਸਕਦੇ ਹੋ।', hi: 'आपको कौन-सा काम आता है, कितने साल से करते हैं, और किस समय काम कर सकते हैं।' },
      'For example: Tailoring and alterations, Home tuition.': { pa: 'ਜਿਵੇਂ: ਕੱਪੜਿਆਂ ਦੀ ਸਿਲਾਈ, ਘਰ ਆ ਕੇ ਟਿਊਸ਼ਨ।', hi: 'जैसे: कपड़ों की सिलाई, घर आकर ट्यूशन।' },
      'What you do, your charges if you like, and when people can reach you.': { pa: 'ਤੁਸੀਂ ਕੀ ਕੰਮ ਕਰਦੇ ਹੋ, ਚਾਹੋ ਤਾਂ ਕਿੰਨੇ ਪੈਸੇ ਲੈਂਦੇ ਹੋ, ਅਤੇ ਕਿਸ ਵੇਲੇ ਗੱਲ ਹੋ ਸਕਦੀ ਹੈ।', hi: 'आप क्या काम करते हैं, चाहें तो कितने पैसे लेते हैं, और किस समय बात हो सकती है।' },
      'For example: Tiffin service, Grocery shop.': { pa: 'ਜਿਵੇਂ: ਟਿਫ਼ਨ ਸਰਵਿਸ, ਕਰਿਆਨੇ ਦੀ ਦੁਕਾਨ।', hi: 'जैसे: टिफ़िन सर्विस, किराने की दुकान।' },
      'What you sell or do, where you are, and when you are open.': { pa: 'ਤੁਸੀਂ ਕੀ ਵੇਚਦੇ ਜਾਂ ਕਰਦੇ ਹੋ, ਥਾਂ ਕਿੱਥੇ ਹੈ, ਅਤੇ ਕਦੋਂ ਖੁੱਲ੍ਹਾ ਹੁੰਦਾ ਹੈ।', hi: 'आप क्या बेचते या करते हैं, जगह कहाँ है, और कब खुला रहता है।' },
    },
  },
];
