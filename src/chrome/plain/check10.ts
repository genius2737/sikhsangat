// The words of the deep check of News, Kirat, Professionals and the TV (30 Dec 2026), in Punjabi (Gurmukhi) and Hindi. The English
// sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has NOT been read by a
// native speaker (docs/NATIVE-READER-LIST.md).
import type { DraftGroup } from '../shellStrings.ts';

export const CHECK10_GROUPS: DraftGroup[] = [
  {
    where: 'app/news-gallery.tsx', text: {
      'The photos could not be loaded. Check the internet and try again.': { pa: 'ਫ਼ੋਟੋਆਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'फ़ोटो नहीं खुल सकीं। इंटरनेट देखें और फिर से कोशिश करें।' },
    },
  },
  {
    where: 'app/kirat/post.tsx, what our server answers about a photo (backend/kirat.js)', text: {
      'That file is not a photo this app can use. Choose a JPEG, PNG or WebP picture.': { pa: 'ਇਹ ਫ਼ਾਈਲ ਅਜਿਹੀ ਫ਼ੋਟੋ ਨਹੀਂ ਜੋ ਇਹ ਐਪ ਵਰਤ ਸਕੇ। JPEG, PNG ਜਾਂ WebP ਤਸਵੀਰ ਚੁਣੋ।', hi: 'यह फ़ाइल ऐसी फ़ोटो नहीं है जो यह ऐप इस्तेमाल कर सके। JPEG, PNG या WebP तस्वीर चुनें।' },
      'The file is not the kind of picture it says it is.': { pa: 'ਇਸ ਫ਼ੋਟੋ ਦੀ ਕਿਸਮ ਇਸ ਦੇ ਨਾਂ ਨਾਲ ਨਹੀਂ ਮਿਲਦੀ। ਕੋਈ ਹੋਰ ਫ਼ੋਟੋ ਚੁਣੋ।', hi: 'इस फ़ोटो की किस्म इसके नाम से नहीं मिलती। कोई और फ़ोटो चुनें।' },
      'That picture is too small to be a photo.': { pa: 'ਇਹ ਤਸਵੀਰ ਬਹੁਤ ਛੋਟੀ ਹੈ। ਕੋਈ ਹੋਰ ਫ਼ੋਟੋ ਚੁਣੋ।', hi: 'यह तस्वीर बहुत छोटी है। कोई और फ़ोटो चुनें।' },
      'That picture is too large. Choose a smaller one.': { pa: 'ਇਹ ਤਸਵੀਰ ਬਹੁਤ ਵੱਡੀ ਹੈ। ਕੋਈ ਛੋਟੀ ਤਸਵੀਰ ਚੁਣੋ।', hi: 'यह तस्वीर बहुत बड़ी है। कोई छोटी तस्वीर चुनें।' },
      'One of the photos is not there any more. Add it again.': { pa: 'ਇੱਕ ਫ਼ੋਟੋ ਹੁਣ ਉੱਥੇ ਨਹੀਂ ਹੈ। ਉਹ ਦੁਬਾਰਾ ਪਾਓ।', hi: 'एक फ़ोटो अब वहाँ नहीं है। उसे फिर से जोड़ें।' },
      'You can add at most 4 photos.': { pa: 'ਤੁਸੀਂ ਵੱਧ ਤੋਂ ਵੱਧ 4 ਤਸਵੀਰਾਂ ਜੋੜ ਸਕਦੇ ਹੋ।', hi: 'आप अधिक से अधिक 4 तस्वीरें जोड़ सकते हैं।' },
      'One of the photos is not valid. Add it again.': { pa: 'ਇੱਕ ਫ਼ੋਟੋ ਠੀਕ ਨਹੀਂ ਹੈ। ਉਹ ਦੁਬਾਰਾ ਪਾਓ।', hi: 'एक फ़ोटो ठीक नहीं है। उसे फिर से जोड़ें।' },
    },
  },
];
