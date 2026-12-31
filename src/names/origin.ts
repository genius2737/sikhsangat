// Where a name comes from ("Gurbani words: har (God) + jeet (victory)"), in Punjabi and Hindi. The list writes it in
// English from a small set of name parts, so the parts are translated here instead of 948 times in the list. An origin
// the owner wrote another way has no words here and is shown as it was written. Drafts until a native reader checks them.
import { ownWord } from '../words/own.ts';

type Two = { pa: string; hi: string };

const KINDS: Record<string, Two> = {
  'Gurbani word': { pa: 'ਗੁਰਬਾਣੀ ਦਾ ਸ਼ਬਦ', hi: 'गुरबाणी का शब्द' },
  'Gurbani words': { pa: 'ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦ', hi: 'गुरबाणी के शब्द' },
  'Punjabi tradition': { pa: 'ਪੰਜਾਬੀ ਰਵਾਇਤ', hi: 'पंजाबी परंपरा' },
  'Sikh history': { pa: 'ਸਿੱਖ ਇਤਿਹਾਸ', hi: 'सिख इतिहास' },
};

// The name part itself: roman, Gurmukhi, Devanagari.
const PARTS = `ajit ਅਜੀਤ अजीत|aman ਅਮਨ अमन|amar ਅਮਰ अमर|amrit ਅੰਮ੍ਰਿਤ अमृत|anand ਅਨੰਦ आनंद|anmol ਅਨਮੋਲ अनमोल|anoop ਅਨੂਪ अनूप|antar ਅੰਤਰ अंतर|arsh ਅਰਸ਼ अर्श|atam ਆਤਮ आतम
bachan ਬਚਨ बचन|bal ਬਲ बल|bans ਬੰਸ बंस|bhagat ਭਗਤ भगत|bhajan ਭਜਨ भजन|bhav ਭਵ भव|bir ਬੀਰ बीर|charan ਚਰਨ चरन|dal ਦਲ दल|daman ਦਮਨ दमन|darshan ਦਰਸ਼ਨ दर्शन|das ਦਾਸ दास|daya ਦਇਆ दया|deep ਦੀਪ दीप|dev ਦੇਵ देव
dharam ਧਰਮ धरम|dhian ਧਿਆਨ ध्यान|dial ਦਿਆਲ दयाल|dil ਦਿਲ दिल|dit ਦਿੱਤ दित्त|ekam ਏਕਮ एकम|fateh ਫ਼ਤਿਹ फतेह|gagan ਗਗਨ गगन|geet ਗੀਤ गीत|gian ਗਿਆਨ ज्ञान|gun ਗੁਣ गुण|gur ਗੁਰ गुर|har ਹਰ हर|harman ਹਰਮਨ हरमन|harsh ਹਰਸ਼ हर्ष
inder ਇੰਦਰ इंदर|ish ਈਸ਼ ईश|jag ਜਗ जग|jai ਜੈ जय|jap ਜਪ जप|jas ਜਸ जस|jashan ਜਸ਼ਨ जश्न|jeet ਜੀਤ जीत|jeevan ਜੀਵਨ जीवन|jinder ਜਿੰਦਰ जिंदर|joban ਜੋਬਨ जोबन|jodh ਜੋਧ जोध|jot ਜੋਤ जोत|kamal ਕਮਲ कमल|kanwal ਕੰਵਲ कंवल|kanwar ਕੰਵਰ कंवर
karam ਕਰਮ करम|karan ਕਰਨ करन|khush ਖ਼ੁਸ਼ खुश|kiran ਕਿਰਨ किरण|kirpal ਕਿਰਪਾਲ किरपाल|kul ਕੁਲ कुल|lakh ਲੱਖ लाख|leen ਲੀਨ लीन|liv ਲਿਵ लिव|mail ਮੇਲ मेल|man ਮਨ मन|meet ਮੀਤ मीत|mehak ਮਹਿਕ महक|mehar ਮਿਹਰ मेहर|naam ਨਾਮ नाम
nav ਨਵ नव|neet ਨੀਤ नीत|nek ਨੇਕ नेक|nirmal ਨਿਰਮਲ निर्मल|noor ਨੂਰ नूर|pal ਪਾਲ पाल|param ਪਰਮ परम|partap ਪਰਤਾਪ परताप|pat ਪਤ पत|pawan ਪਵਨ पवन|prabh ਪ੍ਰਭ प्रभ|preet ਪ੍ਰੀਤ प्रीत|prem ਪ੍ਰੇਮ प्रेम|raj ਰਾਜ राज|raman ਰਮਨ रमन|ran ਰਣ रण
rang ਰੰਗ रंग|ras ਰਸ रस|ratan ਰਤਨ रतन|rav ਰਵ रव|roop ਰੂਪ रूप|sach ਸਚ सच|sahib ਸਾਹਿਬ साहिब|sarab ਸਰਬ सरब|sat ਸਤ सत|sehaj ਸਹਿਜ सहज|sewak ਸੇਵਕ सेवक|shaan ਸ਼ਾਨ शान|shabad ਸ਼ਬਦ शबद|sharan ਸ਼ਰਨ शरण|simar ਸਿਮਰ सिमर|simran ਸਿਮਰਨ सिमरन|simrat ਸਿਮਰਤ सिमरत
sukh ਸੁਖ सुख|sukhman ਸੁਖਮਨ सुखमन|sundar ਸੁੰਦਰ सुंदर|sur ਸੁਰ सुर|taran ਤਰਨ तरन|tej ਤੇਜ तेज|tek ਟੇਕ टेक|ujjal ਉੱਜਲ उज्जल|uttam ਉੱਤਮ उत्तम|veer ਵੀਰ वीर|want ਵੰਤ वंत|winder ਵਿੰਦਰ विंदर|kirat-honest ਕਿਰਤ किरत|kirat-praise ਕੀਰਤ कीरत`; // "kirat" is two words: honest work and praise

// What the part means: English = Punjabi = Hindi.
const GLOSSES = `unconquered=ਜਿਸ ਨੂੰ ਕੋਈ ਜਿੱਤ ਨਾ ਸਕੇ=जिसे कोई जीत न सके|calm=ਸ਼ਾਂਤੀ=शांति|undying=ਜੋ ਕਦੇ ਨਾ ਮਰੇ=जो कभी न मरे|nectar=ਅੰਮ੍ਰਿਤ=अमृत|bliss=ਡੂੰਘੀ ਖ਼ੁਸ਼ੀ=गहरी खुशी|priceless=ਜਿਸ ਦਾ ਮੁੱਲ ਨਾ ਪੈ ਸਕੇ=जिसका मोल न लग सके|matchless=ਬੇਮਿਸਾਲ=बेमिसाल|inner self=ਅੰਦਰਲਾ ਮਨ=अंतर्मन
the heavens=ਅਸਮਾਨ=आसमान|soul=ਆਤਮਾ=आत्मा|word=ਬੋਲ=बोल|strength=ਤਾਕਤ=ताकत|family=ਪਰਿਵਾਰ=परिवार|devotee=ਭਗਤੀ ਕਰਨ ਵਾਲਾ=भक्त|hymn=ਰੱਬ ਦੀ ਸਿਫ਼ਤ ਦਾ ਗੀਤ=रब की महिमा का गीत|devotion=ਭਗਤੀ=भक्ति|brave=ਬਹਾਦਰ=बहादुर|feet=ਪੈਰ=चरण|the Guru's feet=ਗੁਰੂ ਦੇ ਚਰਨ=गुरु के चरण
army=ਫ਼ੌਜ=फ़ौज|self-control=ਸੰਜਮ=संयम|blessed sight=ਪਵਿੱਤਰ ਝਲਕ=पवित्र झलक|servant=ਸੇਵਾ ਕਰਨ ਵਾਲਾ=सेवा करने वाला|compassion=ਰਹਿਮ=रहम|lamp=ਦੀਵਾ=दीपक|divine one=ਰੱਬੀ=दिव्य|righteousness=ਧਰਮ=धर्म|meditation=ਮਨ ਟਿਕਾਉਣਾ=मन टिकाना|kind=ਦਇਆ ਕਰਨ ਵਾਲਾ=दया करने वाला
heart=ਦਿਲ=दिल|given=ਦਿੱਤਾ ਹੋਇਆ=दिया हुआ|the One=ਇੱਕੋ ਰੱਬ=एक ही रब|victory=ਜਿੱਤ=जीत|sky=ਅਸਮਾਨ=आसमान|song=ਗੀਤ=गीत|wisdom=ਸਮਝ=समझ|virtue=ਚੰਗਾ ਗੁਣ=अच्छा गुण|Guru=ਗੁਰੂ=गुरु|God=ਰੱਬ=रब|a heart set on God=ਰੱਬ ਵਿੱਚ ਲੱਗਾ ਮਨ=रब में लगा मन|joy=ਖ਼ੁਸ਼ੀ=खुशी
lord of the skies=ਅਸਮਾਨ ਦਾ ਰਾਜਾ=आसमान का राजा|lord, from the old name for the king of the skies=ਮਾਲਕ; ਅਸਮਾਨ ਦੇ ਰਾਜੇ ਦੇ ਪੁਰਾਣੇ ਨਾਮ ਤੋਂ=मालिक; आसमान के राजा के पुराने नाम से|world=ਦੁਨੀਆ=दुनिया|prayer=ਨਾਮ ਜਪਣਾ=नाम जपना|praise=ਸਿਫ਼ਤ=महिमा|celebration=ਖ਼ੁਸ਼ੀ ਦਾ ਮੌਕਾ=खुशी का मौका
life=ਜ਼ਿੰਦਗੀ=ज़िंदगी|lord of life=ਜਿੰਦ ਦਾ ਮਾਲਕ=जान का मालिक|youth=ਜਵਾਨੀ=जवानी|warrior=ਜੋਧਾ=योद्धा|light=ਰੌਸ਼ਨੀ=रोशनी|lotus=ਕਮਲ ਦਾ ਫੁੱਲ=कमल का फूल|prince=ਰਾਜਕੁਮਾਰ=राजकुमार|grace=ਰੱਬ ਦੀ ਮਿਹਰ=रब की मेहर|doing good=ਚੰਗੇ ਕੰਮ ਕਰਨਾ=अच्छे काम करना|happiness=ਖ਼ੁਸ਼ੀ=खुशी
ray of light=ਰੌਸ਼ਨੀ ਦੀ ਲਕੀਰ=रोशनी की लकीर|honest work=ਸੱਚੀ ਮਿਹਨਤ=सच्ची मेहनत|a hundred thousand=ਸੌ ਹਜ਼ਾਰ=सौ हज़ार|absorbed=ਡੁੱਬਿਆ ਹੋਇਆ=डूबा हुआ|loving focus=ਪਿਆਰ ਨਾਲ ਲੱਗਾ ਧਿਆਨ=प्यार से लगा ध्यान|union=ਮਿਲਾਪ=मिलन|heart, mind=ਦਿਲ=दिल|friend=ਮਿੱਤਰ=मित्र|fragrance=ਖ਼ੁਸ਼ਬੂ=खुशबू
kindness=ਮਿਹਰਬਾਨੀ=मेहरबानी|God's Name=ਰੱਬ ਦਾ ਨਾਮ=रब का नाम|Name=ਰੱਬ ਦਾ ਨਾਮ=रब का नाम|new=ਨਵਾਂ=नया|good way of living=ਜਿਊਣ ਦਾ ਚੰਗਾ ਢੰਗ=जीने का अच्छा ढंग|good=ਚੰਗਾ=अच्छा|pure=ਪਵਿੱਤਰ=पवित्र|glow=ਚਮਕ=चमक|protector=ਰਾਖਾ=रखवाला|highest=ਸਭ ਤੋਂ ਉੱਚਾ=सबसे ऊँचा|glory=ਵਡਿਆਈ=बड़ाई
honour=ਇੱਜ਼ਤ=इज़्ज़त|breeze=ਹਵਾ=हवा|the Lord=ਪ੍ਰਭੂ=प्रभु|love=ਪਿਆਰ=प्यार|kingdom=ਰਾਜੇ ਦੀ ਹਕੂਮਤ=राजा की हुकूमत|royal=ਸ਼ਾਹੀ=शाही|battlefield=ਜੰਗ ਦਾ ਮੈਦਾਨ=जंग का मैदान|colour of love=ਪਿਆਰ ਦਾ ਰੰਗ=प्यार का रंग|sweetness=ਮਿਠਾਸ=मिठास|jewel=ਕੀਮਤੀ ਪੱਥਰ=कीमती पत्थर|sun=ਸੂਰਜ=सूरज
beauty, form=ਸੁੰਦਰਤਾ, ਸ਼ਕਲ=सुंदरता, शक्ल|truth=ਸੱਚਾਈ=सच्चाई|the Master=ਮਾਲਕ=मालिक|all=ਸਭ=सब|inner calm=ਮਨ ਦੀ ਸ਼ਾਂਤੀ=मन की शांति|one who serves=ਸੇਵਾ ਕਰਨ ਵਾਲਾ=सेवा करने वाला|shelter=ਆਸਰਾ=आसरा|remembering God=ਰੱਬ ਨੂੰ ਯਾਦ ਕਰਨਾ=रब को याद करना|remembrance=ਯਾਦ=याद|peace=ਸ਼ਾਂਤੀ=शांति
a peaceful mind=ਸ਼ਾਂਤ ਮਨ=शांत मन|beautiful=ਸੋਹਣਾ=सुंदर|heavenly=ਸਵਰਗ ਦਾ=स्वर्ग का|crossing life's ocean=ਸੰਸਾਰ ਦੇ ਸਮੁੰਦਰ ਤੋਂ ਪਾਰ ਹੋਣਾ=संसार के सागर से पार होना|crossing over=ਪਾਰ ਹੋਣਾ=पार होना|radiance=ਚਮਕ=चमक|support=ਸਹਾਰਾ=सहारा|bright=ਚਮਕਦਾ=चमकता|noble=ਸਭ ਤੋਂ ਵਧੀਆ=सबसे बढ़िया|blessed with=ਵਾਲਾ=वाला`;

const table = (text: string, mark: string) => {
  const out = new Map<string, Two>();
  for (const row of text.split(/[|\n]/)) { const [en, pa, hi] = row.split(mark); out.set(en, { pa, hi }); }
  return out;
};
let parts: Map<string, Two> | null = null, glosses: Map<string, Two> | null = null;

/** The origin in `lang`, or as it was written when any part of it has no words here. */
export function originIn(origin: string, lang: string): string {
  const at = origin.indexOf(': '), en = at < 0 ? origin : origin.slice(0, at), kind = KINDS[en];
  if (!kind) return origin;
  // The owner's own word for the label (dashboard, App words) comes first.
  if (lang !== 'pa' && lang !== 'hi') return (ownWord('en', en) ?? en) + origin.slice(en.length);
  const label = ownWord(lang, en) ?? kind[lang];
  if (at < 0) return label;
  parts ??= table(PARTS, ' '); glosses ??= table(GLOSSES, '=');
  const out: string[] = [];
  for (const bit of origin.slice(at + 2).split(' + ')) {
    const m = /^(\w+) \((.+)\)$/.exec(bit);
    const part = m && parts.get(m[1] === 'kirat' ? `kirat-${m[2].split(' ')[0]}` : m[1]), gloss = m && glosses.get(m[2]);
    if (!part || !gloss) return origin;
    out.push(part[lang] === gloss[lang] ? part[lang] : `${part[lang]} (${gloss[lang]})`); // the same word twice says nothing
  }
  return `${label}: ${out.join(' + ')}`;
}
