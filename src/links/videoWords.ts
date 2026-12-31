// The names shown beside a video (owner, 31 Dec 2026: the app's own words do not say YouTube on its rows and players; the
// channel's name stays). The lists keep their credits whole, so the dashboard still shows which rows are YouTube videos,
// and the Credits and Privacy pages say where the videos come from. Pure, no imports: tested in videoWords.test.mjs.
const YT = /you\s?tube/i;

// 'YouTube channel Meditative Mind' -> 'Meditative Mind'; 'YouTube: Kanhaiya Ji' -> 'Kanhaiya Ji'; 'SGPC, Sri Amritsar (YouTube)'
// -> 'SGPC, Sri Amritsar'; 'YouTube' alone and a web address -> ''. Words without YouTube and without an address come back as they are.
export function plainName(text: string | null | undefined): string {
  const raw = String(text ?? '').trim();
  if (!YT.test(raw) && !/https?:\/\//i.test(raw)) return raw;
  return raw
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/;?\s*(plays?|shown) (only )?in youtube['’]s (own|official) player\.?/gi, '')
    .replace(/,?\s*in youtube['’]s (own|official) player\.?/gi, '')
    .replace(/\s*\((youtube channel )?@[\w.-]+\)/gi, '') // an address on YouTube
    .replace(/,\s*youtube channel\s*["“][^"”]*["”]/gi, '') // whose channel it is has been said already
    .replace(/\byoutube channel\b:?\s*/gi, '')
    .replace(/\(youtube:\s*([^)]*)\)/gi, '($1)')
    .replace(/\s*\((on )?youtube\)/gi, '')
    .replace(/,?\s+on youtube\b/gi, '')
    .replace(/\byoutube\b\s*[:·-]?\s*/gi, '')
    .replace(/\s+-\s+topic$/i, '') // YouTube's own ending for a channel it made itself from a singer's name
    .replace(/\s{2,}/g, ' ').replace(/\s+([,;.)])/g, '$1').replace(/^[\s,;:·.-]+|[\s,;:·-]+$/g, '').trim();
}


// A station's name that ends in "(YouTube)" (SGPC's sound and its picture have the same name): the picture says "(video)".
export const stationName = (name: string): string => name.replace(/\s*\(YouTube\)\s*$/i, ' (video)');
