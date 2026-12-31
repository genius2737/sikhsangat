// Subliminal Affirmation: 100 short affirmations, written for this app in plain English (our own wording, copied from nowhere).
// They are everyday encouragement, not Gurbani: Gurbani is never used as looping affirmation text.
// Each line has its own everyday Punjabi and Hindi: the same thought said the way people say it, not word by word. On a Punjabi
// or Hindi page these are the lines that are shown and spoken. They read the same for a man and a woman (no he/she endings), are
// at most 60 letters (the background layer's limit), and are marked 'needs-review' until a native reader has checked them.
// Health lines are about gentle habits only: no medical, therapeutic or guaranteed claims.
import type { Affirmation, ThemeId } from './logic';

// One line in the three languages. Written as a call, so the owner can change each of them in the dashboard (App words), and
// so that a native reader's file has them (babel/appWords.js finds such calls by itself).
type Said = { en: string; pa: string; hi: string };
const say = (en: string, pa: string, hi: string): Said => ({ en, pa, hi });
const R = 'needs-review' as const;
// Object.assign onto the line itself: a copy would stop reading the owner's word.
const theme = (t: ThemeId, prefix: string, rows: Said[]): Affirmation[] =>
  rows.map((row, i) => Object.assign(row, { id: `${prefix}${String(i + 1).padStart(2, '0')}`, theme: t, paStatus: R, hiStatus: R }));

// The five lines the owner's own list starts with (src/data/seed/affirm_lines.json). A server that was set up before these had
// Punjabi and Hindi sends only the English, so the app has them here too (lineIn in ./logic.ts).
export const STARTER: Said[] = [
  say('I am calm and steady', 'ਮੈਂ ਸ਼ਾਂਤ ਹਾਂ ਅਤੇ ਮੇਰਾ ਮਨ ਟਿਕਿਆ ਹੋਇਆ ਹੈ', 'मैं शांत हूँ और मेरा मन ठहरा हुआ है'),
  say('I breathe slowly and rest', 'ਹੌਲੀ-ਹੌਲੀ ਸਾਹ, ਅਤੇ ਆਰਾਮ', 'धीरे-धीरे साँस, और आराम'),
  say('I am thankful for today', 'ਅੱਜ ਦੇ ਦਿਨ ਲਈ ਧੰਨਵਾਦ', 'आज के दिन के लिए धन्यवाद'),
  say('I can take one small step', 'ਇੱਕ ਛੋਟਾ ਕਦਮ ਮੇਰੇ ਹੱਥ ਵਿੱਚ ਹੈ', 'एक छोटा क़दम मेरे हाथ में है'),
  say('I am doing my best', 'ਮੇਰੇ ਵੱਲੋਂ ਪੂਰੀ ਕੋਸ਼ਿਸ਼ ਹੈ', 'मेरी तरफ़ से पूरी कोशिश है'),
];

export const WORDS: Affirmation[] = [
  ...theme('calm', 'calm', [
    say('My breath is slow and steady.', 'ਮੇਰਾ ਸਾਹ ਹੌਲੀ ਅਤੇ ਆਰਾਮ ਨਾਲ ਚੱਲ ਰਿਹਾ ਹੈ।', 'मेरी साँस धीमी और आराम से चल रही है।'),
    say('This moment is enough.', 'ਇਹ ਪਲ ਹੀ ਕਾਫ਼ੀ ਹੈ।', 'यह पल ही काफ़ी है।'),
    say('My shoulders can soften now.', 'ਹੁਣ ਮੇਰੇ ਮੋਢੇ ਢਿੱਲੇ ਹੋ ਸਕਦੇ ਹਨ।', 'अब मेरे कंधे ढीले हो सकते हैं।'),
    say('I let this thought pass like a cloud.', 'ਇਹ ਖ਼ਿਆਲ ਬੱਦਲ ਵਾਂਗ ਲੰਘ ਜਾਵੇਗਾ।', 'यह ख़याल बादल की तरह गुज़र जाएगा।'),
    say('There is no rush right now.', 'ਇਸ ਵੇਲੇ ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ।', 'अभी कोई जल्दी नहीं है।'),
    say('My mind is settling, one breath at a time.', 'ਹਰ ਸਾਹ ਨਾਲ ਮੇਰਾ ਮਨ ਸ਼ਾਂਤ ਹੋ ਰਿਹਾ ਹੈ।', 'हर साँस के साथ मेरा मन शांत हो रहा है।'),
    say('Peace is closer than I think.', 'ਸ਼ਾਂਤੀ ਮੇਰੀ ਸੋਚ ਤੋਂ ਵੀ ਨੇੜੇ ਹੈ।', 'शांति मेरी सोच से भी ज़्यादा पास है।'),
    say('I am allowed to slow down.', 'ਮੈਂ ਹੌਲੀ ਚੱਲਾਂ, ਤਾਂ ਵੀ ਠੀਕ ਹੈ।', 'मैं धीरे चलूँ, तो भी ठीक है।'),
    say('Quiet is a good place to rest.', 'ਚੁੱਪ ਵਿੱਚ ਮਨ ਨੂੰ ਆਰਾਮ ਮਿਲਦਾ ਹੈ।', 'ख़ामोशी में मन को आराम मिलता है।'),
    say('Whatever happens, I can take the next small step.', 'ਕੁਝ ਵੀ ਹੋਵੇ, ਅਗਲਾ ਛੋਟਾ ਕਦਮ ਮੇਰੇ ਹੱਥ ਵਿੱਚ ਹੈ।', 'कुछ भी हो, अगला छोटा क़दम मेरे हाथ में है।'),
    say('My heart is steady and kind.', 'ਮੇਰਾ ਦਿਲ ਸ਼ਾਂਤ ਅਤੇ ਨਰਮ ਹੈ।', 'मेरा दिल शांत और नरम है।'),
    say('I let go of what I cannot change today.', 'ਜੋ ਅੱਜ ਬਦਲ ਨਹੀਂ ਸਕਦਾ, ਉਹ ਮੈਂ ਛੱਡ ਦਿੱਤਾ।', 'जो आज बदल नहीं सकता, वह मैंने छोड़ दिया।'),
    say('Calm grows each time I come back to my breath.', 'ਸਾਹ ਵੱਲ ਧਿਆਨ ਦਿੰਦਿਆਂ ਹੀ ਮਨ ਟਿਕਣ ਲੱਗਦਾ ਹੈ।', 'साँस पर ध्यान देते ही मन ठहरने लगता है।'),
    say('The world can wait while I breathe.', 'ਮੈਂ ਸਾਹ ਲੈ ਲਵਾਂ, ਦੁਨੀਆ ਉਡੀਕ ਲਵੇਗੀ।', 'मैं साँस ले लूँ, दुनिया इंतज़ार कर लेगी।'),
    say('Right now, I can rest my mind.', 'ਹੁਣ ਮੇਰੇ ਮਨ ਦੇ ਆਰਾਮ ਦਾ ਵੇਲਾ ਹੈ।', 'अभी मेरे मन के आराम का समय है।'),
  ]),
  ...theme('confidence', 'conf', [
    say('I trust myself to learn as I go.', 'ਮੈਨੂੰ ਖ਼ੁਦ ਤੇ ਭਰੋਸਾ ਹੈ, ਕਰਦਿਆਂ-ਕਰਦਿਆਂ ਸਭ ਆ ਜਾਂਦਾ ਹੈ।', 'मुझे ख़ुद पर भरोसा है, करते-करते सब आ जाता है।'),
    say('My voice matters.', 'ਮੇਰੀ ਗੱਲ ਵੀ ਜ਼ਰੂਰੀ ਹੈ।', 'मेरी बात भी ज़रूरी है।'),
    say('I have done hard things before.', 'ਮੈਂ ਪਹਿਲਾਂ ਵੀ ਔਖੇ ਕੰਮ ਕੀਤੇ ਹਨ।', 'मैंने पहले भी मुश्किल काम किए हैं।'),
    say('Mistakes help me grow.', 'ਗ਼ਲਤੀਆਂ ਤੋਂ ਮੈਨੂੰ ਸਿੱਖਣ ਨੂੰ ਮਿਲਦਾ ਹੈ।', 'ग़लतियों से मुझे सीखने को मिलता है।'),
    say('I am enough, just as I am today.', 'ਅੱਜ ਮੈਂ ਜੋ ਹਾਂ, ਉਹੀ ਕਾਫ਼ੀ ਹੈ।', 'आज मैं जो हूँ, वही काफ़ी है।'),
    say('Asking for help is a strength too.', 'ਮਦਦ ਮੰਗਣਾ ਵੀ ਹਿੰਮਤ ਦਾ ਕੰਮ ਹੈ।', 'मदद माँगना भी हिम्मत का काम है।'),
    say('I have something good to give.', 'ਮੇਰੇ ਕੋਲ ਵੀ ਦੇਣ ਲਈ ਕੁਝ ਚੰਗਾ ਹੈ।', 'मेरे पास भी देने के लिए कुछ अच्छा है।'),
    say('I speak kindly to myself.', 'ਆਪਣੇ ਨਾਲ ਵੀ ਮੇਰੇ ਬੋਲ ਪਿਆਰ ਵਾਲੇ ਹਨ।', 'ख़ुद से भी मेरी बोली प्यार भरी है।'),
    say('Every small win counts.', 'ਹਰ ਛੋਟੀ ਜਿੱਤ ਵੀ ਜਿੱਤ ਹੈ।', 'हर छोटी जीत भी जीत है।'),
    say('I hold my head high and breathe deeply.', 'ਮੇਰਾ ਸਿਰ ਉੱਚਾ ਹੈ ਅਤੇ ਸਾਹ ਡੂੰਘਾ ਹੈ।', 'मेरा सिर ऊँचा है और साँस गहरी है।'),
    say('My effort is worth something.', 'ਮੇਰੀ ਮਿਹਨਤ ਦਾ ਮੁੱਲ ਹੈ।', 'मेरी मेहनत की क़ीमत है।'),
    say('I do not need to be perfect to begin.', 'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਸਭ ਕੁਝ ਆਉਣਾ ਜ਼ਰੂਰੀ ਨਹੀਂ।', 'शुरू करने के लिए सब कुछ आना ज़रूरी नहीं।'),
    say('My belief in myself is growing.', 'ਮੇਰਾ ਆਪਣੇ ਉੱਤੇ ਭਰੋਸਾ ਵਧ ਰਿਹਾ ਹੈ।', 'ख़ुद पर मेरा भरोसा बढ़ रहा है।'),
    say('Today I show up as myself.', 'ਅੱਜ ਮੈਨੂੰ ਕੋਈ ਹੋਰ ਬਣਨ ਦੀ ਲੋੜ ਨਹੀਂ।', 'आज मुझे कोई और बनने की ज़रूरत नहीं।'),
  ]),
  ...theme('gratitude', 'grat', [
    say('I am thankful for this new day.', 'ਇਸ ਨਵੇਂ ਦਿਨ ਲਈ ਮੈਂ ਸ਼ੁਕਰਗੁਜ਼ਾਰ ਹਾਂ।', 'इस नए दिन के लिए मैं शुक्रगुज़ार हूँ।'),
    say('There is good in my life, even in small things.', 'ਮੇਰੀ ਜ਼ਿੰਦਗੀ ਵਿੱਚ ਬਹੁਤ ਕੁਝ ਚੰਗਾ ਹੈ, ਛੋਟਾ ਹੀ ਸਹੀ।', 'मेरी ज़िंदगी में बहुत कुछ अच्छा है, छोटा ही सही।'),
    say('I am grateful for the people who care about me.', 'ਮੇਰੀ ਪਰਵਾਹ ਕਰਨ ਵਾਲਿਆਂ ਦਾ ਦਿਲੋਂ ਧੰਨਵਾਦ।', 'मेरी परवाह करने वालों का दिल से धन्यवाद।'),
    say('A warm meal is a gift.', 'ਗਰਮ ਖਾਣਾ ਮਿਲਣਾ ਵੀ ਵੱਡੀ ਗੱਲ ਹੈ।', 'गरम खाना मिलना भी बड़ी बात है।'),
    say('I notice what is going right.', 'ਮੇਰਾ ਧਿਆਨ ਉਸ ਵੱਲ ਹੈ ਜੋ ਠੀਕ ਚੱਲ ਰਿਹਾ ਹੈ।', 'मेरा ध्यान उस पर है जो ठीक चल रहा है।'),
    say('Thank you, body, for carrying me today.', 'ਅੱਜ ਸਾਥ ਦੇਣ ਲਈ, ਮੇਰੇ ਸਰੀਰ, ਤੇਰਾ ਧੰਨਵਾਦ।', 'आज साथ देने के लिए, मेरे शरीर, तेरा धन्यवाद।'),
    say('Every breath is a reason to be thankful.', 'ਹਰ ਸਾਹ ਸ਼ੁਕਰ ਕਰਨ ਦੀ ਇੱਕ ਵਜ੍ਹਾ ਹੈ।', 'हर साँस शुक्र करने की एक वजह है।'),
    say('I have enough for today.', 'ਅੱਜ ਲਈ ਮੇਰੇ ਕੋਲ ਕਾਫ਼ੀ ਹੈ।', 'आज के लिए मेरे पास काफ़ी है।'),
    say('Kind words I have heard stay with me.', 'ਲੋਕਾਂ ਦੇ ਮਿੱਠੇ ਬੋਲ ਮੈਨੂੰ ਯਾਦ ਰਹਿੰਦੇ ਹਨ।', 'लोगों की मीठी बातें मुझे याद रहती हैं।'),
    say('I am thankful for lessons, even the hard ones.', 'ਹਰ ਸਬਕ ਲਈ ਧੰਨਵਾਦ, ਔਖੇ ਸਬਕ ਲਈ ਵੀ।', 'हर सबक़ के लिए धन्यवाद, मुश्किल सबक़ के लिए भी।'),
    say('Simple joys fill my day.', 'ਨਿੱਕੀਆਂ-ਨਿੱਕੀਆਂ ਖ਼ੁਸ਼ੀਆਂ ਨਾਲ ਮੇਰਾ ਦਿਨ ਭਰ ਜਾਂਦਾ ਹੈ।', 'छोटी-छोटी ख़ुशियों से मेरा दिन भर जाता है।'),
    say('What I have been given, I can share.', 'ਜੋ ਮੈਨੂੰ ਮਿਲਿਆ ਹੈ, ਉਹ ਵੰਡਣ ਲਈ ਵੀ ਹੈ।', 'जो मुझे मिला है, वह बाँटने के लिए भी है।'),
    say('Gratitude makes my heart lighter.', 'ਸ਼ੁਕਰ ਕਰਨ ਨਾਲ ਮੇਰਾ ਦਿਲ ਹਲਕਾ ਹੁੰਦਾ ਹੈ।', 'शुक्र करने से मेरा दिल हल्का होता है।'),
    say('I am thankful for a roof, water and rest.', 'ਛੱਤ, ਪਾਣੀ ਅਤੇ ਆਰਾਮ ਲਈ ਮੈਂ ਸ਼ੁਕਰਗੁਜ਼ਾਰ ਹਾਂ।', 'छत, पानी और आराम के लिए मैं शुक्रगुज़ार हूँ।'),
    say('Today I will say thank you more often.', 'ਅੱਜ ਧੰਨਵਾਦ ਕਹਿਣ ਦਾ ਕੋਈ ਮੌਕਾ ਨਹੀਂ ਛੱਡਣਾ।', 'आज धन्यवाद कहने का कोई मौक़ा नहीं छोड़ना।'),
  ]),
  ...theme('health', 'heal', [
    say('I listen to what my body needs.', 'ਮੇਰਾ ਧਿਆਨ ਆਪਣੇ ਸਰੀਰ ਦੀ ਲੋੜ ਵੱਲ ਹੈ।', 'मेरा ध्यान अपने शरीर की ज़रूरत पर है।'),
    say('Drinking water is one way I care for myself.', 'ਪਾਣੀ ਪੀਣਾ ਵੀ ਆਪਣਾ ਖ਼ਿਆਲ ਰੱਖਣਾ ਹੈ।', 'पानी पीना भी अपना ख़याल रखना है।'),
    say('Rest is part of taking care of me.', 'ਆਰਾਮ ਕਰਨਾ ਵੀ ਆਪਣੀ ਸੰਭਾਲ ਹੈ।', 'आराम करना भी अपनी देखभाल है।'),
    say('I move my body gently today.', 'ਅੱਜ ਆਰਾਮ ਨਾਲ ਥੋੜ੍ਹਾ ਹਿੱਲਣਾ-ਜੁੱਲਣਾ ਹੈ।', 'आज आराम से थोड़ा हिलना-डुलना है।'),
    say('I am patient with my body.', 'ਮੈਂ ਆਪਣੇ ਸਰੀਰ ਨਾਲ ਸਬਰ ਰੱਖਣਾ ਹੈ।', 'मुझे अपने शरीर के साथ सब्र रखना है।'),
    say('Small healthy choices add up.', 'ਛੋਟੀਆਂ-ਛੋਟੀਆਂ ਚੰਗੀਆਂ ਆਦਤਾਂ ਵੱਡਾ ਫ਼ਰਕ ਪਾਉਂਦੀਆਂ ਹਨ।', 'छोटी-छोटी अच्छी आदतें बड़ा फ़र्क़ लाती हैं।'),
    say('I eat slowly and enjoy my food.', 'ਖਾਣਾ ਹੌਲੀ-ਹੌਲੀ, ਸੁਆਦ ਨਾਲ ਖਾਣਾ ਹੈ।', 'खाना धीरे-धीरे, स्वाद लेकर खाना है।'),
    say('Fresh air and a short walk are good for me.', 'ਤਾਜ਼ੀ ਹਵਾ ਅਤੇ ਥੋੜ੍ਹੀ ਸੈਰ ਮੇਰੇ ਲਈ ਚੰਗੀ ਹੈ।', 'ताज़ी हवा और थोड़ी सैर मेरे लिए अच्छी है।'),
    say('It is okay to ask a doctor for help.', 'ਡਾਕਟਰ ਤੋਂ ਮਦਦ ਲੈਣਾ ਚੰਗੀ ਗੱਲ ਹੈ।', 'डॉक्टर से मदद लेना अच्छी बात है।'),
    say('I treat my body like a good friend.', 'ਮੇਰਾ ਸਰੀਰ ਮੇਰਾ ਚੰਗਾ ਦੋਸਤ ਹੈ।', 'मेरा शरीर मेरा अच्छा दोस्त है।'),
    say('I give myself time to recover.', 'ਠੀਕ ਹੋਣ ਲਈ ਮੇਰੇ ਕੋਲ ਸਮਾਂ ਹੈ।', 'ठीक होने के लिए मेरे पास समय है।'),
    say('Each day I care for myself a little.', 'ਹਰ ਰੋਜ਼ ਥੋੜ੍ਹਾ ਸਮਾਂ ਆਪਣੇ ਲਈ ਵੀ ਹੈ।', 'हर रोज़ थोड़ा समय अपने लिए भी है।'),
    say('My body has worked hard for me.', 'ਮੇਰੇ ਸਰੀਰ ਨੇ ਮੇਰੇ ਲਈ ਬਹੁਤ ਮਿਹਨਤ ਕੀਤੀ ਹੈ।', 'मेरे शरीर ने मेरे लिए बहुत मेहनत की है।'),
    say('Taking a break is a healthy choice.', 'ਥੋੜ੍ਹੀ ਦੇਰ ਰੁਕਣਾ ਸਿਹਤ ਲਈ ਚੰਗਾ ਹੈ।', 'थोड़ी देर रुकना सेहत के लिए अच्छा है।'),
  ]),
  ...theme('focus', 'focs', [
    say('One task at a time is enough.', 'ਇੱਕ ਵੇਲੇ ਇੱਕ ਕੰਮ ਹੀ ਕਾਫ਼ੀ ਹੈ।', 'एक समय में एक काम ही काफ़ी है।'),
    say('My attention is here, on this.', 'ਮੇਰਾ ਧਿਆਨ ਇੱਥੇ, ਇਸੇ ਕੰਮ ਵਿੱਚ ਹੈ।', 'मेरा ध्यान यहीं, इसी काम में है।'),
    say('When my mind wanders, I gently come back.', 'ਧਿਆਨ ਭਟਕੇ ਤਾਂ ਆਰਾਮ ਨਾਲ ਵਾਪਸ ਲੈ ਆਉਣਾ ਹੈ।', 'ध्यान भटके तो आराम से वापस ले आना है।'),
    say('Clear steps make big jobs smaller.', 'ਛੋਟੇ ਹਿੱਸੇ ਕਰੀਏ ਤਾਂ ਵੱਡਾ ਕੰਮ ਸੌਖਾ ਹੋ ਜਾਂਦਾ ਹੈ।', 'छोटे हिस्से करें तो बड़ा काम आसान हो जाता है।'),
    say('I start with the first small step.', 'ਪਹਿਲਾ ਛੋਟਾ ਕਦਮ ਹੁਣੇ ਚੁੱਕਣਾ ਹੈ।', 'पहला छोटा क़दम अभी उठाना है।'),
    say('Other things can wait.', 'ਬਾਕੀ ਗੱਲਾਂ ਬਾਅਦ ਵਿੱਚ ਵੀ ਹੋ ਸਕਦੀਆਂ ਹਨ।', 'बाक़ी बातें बाद में भी हो सकती हैं।'),
    say('My mind is clear and ready.', 'ਮੇਰਾ ਮਨ ਸਾਫ਼ ਹੈ ਅਤੇ ਮੈਂ ਤਿਆਰ ਹਾਂ।', 'मेरा मन साफ़ है और मैं तैयार हूँ।'),
    say('I finish what matters most first.', 'ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਕੰਮ ਸਭ ਤੋਂ ਪਹਿਲਾਂ।', 'सबसे ज़रूरी काम सबसे पहले।'),
    say('Steady work brings steady progress.', 'ਲਗਾਤਾਰ ਮਿਹਨਤ ਨਾਲ ਕੰਮ ਅੱਗੇ ਵਧਦਾ ਹੈ।', 'लगातार मेहनत से काम आगे बढ़ता है।'),
    say('I give this moment my full attention.', 'ਇਸ ਵੇਲੇ ਮੇਰਾ ਪੂਰਾ ਧਿਆਨ ਇੱਥੇ ਹੀ ਹੈ।', 'इस समय मेरा पूरा ध्यान यहीं है।'),
    say('Learning takes time, and I have time.', 'ਸਿੱਖਣ ਵਿੱਚ ਸਮਾਂ ਲੱਗਦਾ ਹੈ, ਅਤੇ ਮੇਰੇ ਕੋਲ ਸਮਾਂ ਹੈ।', 'सीखने में समय लगता है, और मेरे पास समय है।'),
    say('Short breaks help me think clearly.', 'ਥੋੜ੍ਹਾ ਆਰਾਮ ਕਰਨ ਨਾਲ ਸੋਚ ਸਾਫ਼ ਹੋ ਜਾਂਦੀ ਹੈ।', 'थोड़ा आराम करने से सोच साफ़ हो जाती है।'),
    say('I know what I am working on right now.', 'ਮੈਨੂੰ ਪਤਾ ਹੈ ਕਿ ਹੁਣ ਕੀ ਕਰਨਾ ਹੈ।', 'मुझे पता है कि अभी क्या करना है।'),
    say('Progress matters more than perfect.', 'ਬਿਲਕੁਲ ਸਹੀ ਨਾ ਵੀ ਹੋਵੇ, ਕੰਮ ਅੱਗੇ ਵਧਣਾ ਚਾਹੀਦਾ ਹੈ।', 'बिलकुल सही न भी हो, काम आगे बढ़ना चाहिए।'),
  ]),
  ...theme('sleep', 'slep', [
    say('The day is done. I can rest now.', 'ਦਿਨ ਪੂਰਾ ਹੋ ਗਿਆ। ਹੁਣ ਆਰਾਮ ਦਾ ਵੇਲਾ ਹੈ।', 'दिन पूरा हो गया। अब आराम का समय है।'),
    say('My body feels heavy and relaxed.', 'ਮੇਰਾ ਸਰੀਰ ਭਾਰਾ ਅਤੇ ਢਿੱਲਾ ਹੋ ਰਿਹਾ ਹੈ।', 'मेरा शरीर भारी और ढीला हो रहा है।'),
    say("Tomorrow's work can wait until tomorrow.", 'ਕੱਲ੍ਹ ਦਾ ਕੰਮ ਕੱਲ੍ਹ ਦੇਖਾਂਗੇ।', 'कल का काम कल देखेंगे।'),
    say('I did what I could today.', 'ਅੱਜ ਜਿੰਨਾ ਹੋ ਸਕਿਆ, ਮੈਂ ਕੀਤਾ।', 'आज जितना हो सका, मैंने किया।'),
    say('With each breath, sleep comes a little closer.', 'ਹਰ ਸਾਹ ਨਾਲ ਨੀਂਦ ਥੋੜ੍ਹੀ ਹੋਰ ਨੇੜੇ ਆ ਰਹੀ ਹੈ।', 'हर साँस के साथ नींद थोड़ी और पास आ रही है।'),
    say('My thoughts are slowing down.', 'ਮੇਰੇ ਖ਼ਿਆਲ ਹੌਲੀ ਹੋ ਰਹੇ ਹਨ।', 'मेरे ख़याल धीमे हो रहे हैं।'),
    say('The night is quiet and soft.', 'ਰਾਤ ਸ਼ਾਂਤ ਹੈ ਅਤੇ ਸਭ ਪਾਸੇ ਚੁੱਪ ਹੈ।', 'रात शांत है और हर तरफ़ ख़ामोशी है।'),
    say('I let the day go, piece by piece.', 'ਦਿਨ ਦੀਆਂ ਗੱਲਾਂ ਇੱਕ-ਇੱਕ ਕਰ ਕੇ ਛੁੱਟ ਰਹੀਆਂ ਹਨ।', 'दिन की बातें एक-एक करके छूट रही हैं।'),
    say('My pillow is a place of rest.', 'ਮੇਰਾ ਸਿਰਹਾਣਾ ਆਰਾਮ ਦੀ ਥਾਂ ਹੈ।', 'मेरा तकिया आराम की जगह है।'),
    say('It is okay to drift off now.', 'ਹੁਣ ਸੌਂ ਜਾਣਾ ਠੀਕ ਹੈ।', 'अब सो जाना ठीक है।'),
    say('My face, jaw and hands are relaxing.', 'ਮੇਰਾ ਚਿਹਰਾ, ਜਬਾੜਾ ਅਤੇ ਹੱਥ ਢਿੱਲੇ ਹੋ ਰਹੇ ਹਨ।', 'मेरा चेहरा, जबड़ा और हाथ ढीले हो रहे हैं।'),
    say('Rest tonight helps me tomorrow.', 'ਅੱਜ ਰਾਤ ਦਾ ਆਰਾਮ ਕੱਲ੍ਹ ਮੇਰੇ ਕੰਮ ਆਵੇਗਾ।', 'आज रात का आराम कल मेरे काम आएगा।'),
    say('Nothing more is needed from me tonight.', 'ਅੱਜ ਰਾਤ ਹੋਰ ਕੁਝ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ।', 'आज रात और कुछ करने की ज़रूरत नहीं।'),
    say('Sleep comes when it is ready, and that is fine.', 'ਨੀਂਦ ਆਪਣੇ ਵੇਲੇ ਸਿਰ ਆ ਜਾਵੇਗੀ, ਕੋਈ ਗੱਲ ਨਹੀਂ।', 'नींद अपने समय पर आ जाएगी, कोई बात नहीं।'),
  ]),
  ...theme('courage', 'cour', [
    say('I can feel afraid and still take a step.', 'ਡਰ ਲੱਗੇ, ਤਾਂ ਵੀ ਇੱਕ ਕਦਮ ਚੁੱਕਿਆ ਜਾ ਸਕਦਾ ਹੈ।', 'डर लगे, तो भी एक क़दम उठाया जा सकता है।'),
    say('I face today with an open heart.', 'ਅੱਜ ਦੇ ਦਿਨ ਲਈ ਮੇਰਾ ਦਿਲ ਖੁੱਲ੍ਹਾ ਹੈ।', 'आज के दिन के लिए मेरा दिल खुला है।'),
    say('Hard moments pass.', 'ਔਖਾ ਵੇਲਾ ਵੀ ਲੰਘ ਜਾਂਦਾ ਹੈ।', 'मुश्किल समय भी गुज़र जाता है।'),
    say('I stand with what is true and fair.', 'ਮੈਂ ਸੱਚ ਅਤੇ ਇਨਸਾਫ਼ ਦੇ ਨਾਲ ਹਾਂ।', 'मैं सच और इंसाफ़ के साथ हूँ।'),
    say('My spirit stays high, even on hard days.', 'ਔਖੇ ਦਿਨਾਂ ਵਿੱਚ ਵੀ ਮੇਰਾ ਹੌਸਲਾ ਉੱਚਾ ਰਹਿੰਦਾ ਹੈ।', 'मुश्किल दिनों में भी मेरा हौसला ऊँचा रहता है।'),
    say('I am braver than I feel right now.', 'ਮੇਰੇ ਵਿੱਚ ਮੇਰੀ ਸੋਚ ਤੋਂ ਵੱਧ ਹਿੰਮਤ ਹੈ।', 'मुझमें मेरी सोच से ज़्यादा हिम्मत है।'),
    say('I can try again tomorrow.', 'ਕੱਲ੍ਹ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰ ਲਵਾਂਗੇ।', 'कल फिर कोशिश कर लेंगे।'),
    say('Saying no can take courage, and that is okay.', 'ਨਾਂਹ ਕਹਿਣ ਲਈ ਵੀ ਹਿੰਮਤ ਚਾਹੀਦੀ ਹੈ, ਅਤੇ ਇਹ ਠੀਕ ਹੈ।', 'ना कहने के लिए भी हिम्मत चाहिए, और यह ठीक है।'),
    say('I speak up with kindness and truth.', 'ਮੈਂ ਆਪਣੀ ਗੱਲ ਪਿਆਰ ਅਤੇ ਸੱਚ ਨਾਲ ਕਹਿਣੀ ਹੈ।', 'मुझे अपनी बात प्यार और सच्चाई से कहनी है।'),
    say('Every step forward counts, however small.', 'ਅੱਗੇ ਵੱਲ ਛੋਟਾ ਕਦਮ ਵੀ ਕਦਮ ਹੈ।', 'आगे की ओर छोटा क़दम भी क़दम है।'),
    say('I help others when I can.', 'ਜਦੋਂ ਹੋ ਸਕੇ, ਦੂਜਿਆਂ ਦੀ ਮਦਦ ਕਰਨੀ ਹੈ।', 'जब हो सके, दूसरों की मदद करनी है।'),
    say('I do not have to face everything alone.', 'ਮੈਨੂੰ ਸਭ ਕੁਝ ਇਕੱਲਿਆਂ ਨਹੀਂ ਕਰਨਾ ਪੈਂਦਾ।', 'मुझे सब कुछ अकेले नहीं करना पड़ता।'),
    say('Change can be a new beginning.', 'ਬਦਲਾਅ ਨਵੀਂ ਸ਼ੁਰੂਆਤ ਵੀ ਹੋ ਸਕਦਾ ਹੈ।', 'बदलाव नई शुरुआत भी हो सकता है।'),
    say('I keep going, one day at a time.', 'ਇੱਕ-ਇੱਕ ਦਿਨ ਕਰ ਕੇ ਅੱਗੇ ਵਧਦੇ ਜਾਣਾ ਹੈ।', 'एक-एक दिन करके आगे बढ़ते जाना है।'),
  ]),
];
