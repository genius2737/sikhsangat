// Branding inside exported practice files (brief 12, C-5). Pure byte work, no React; tested against ffprobe by
// src/library/exportTag.test.mjs.
//
//  - m4a (the phone's recording): iTunes-style tags in moov/udta/meta/ilst (title, artist, album, tool, date,
//    comment) and the app's own image as cover art ("covr"). Chunk offsets are moved when the tags grow a moov that
//    sits before the audio, so the sound is not touched.
//  - WAV (the browser's export, made from the decoded take): 16-bit PCM with a LIST/INFO chunk (INAM, IART, IPRD,
//    ISFT, ICRD, ICMT). WAV has no standard cover art, so there is none.
// No spoken or audible branding is ever added: the sound is only the singer's own.

export type Tags = { title: string; artist: string; album: string; tool: string; date: string; comment: string };

const enc = new TextEncoder();
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const le32 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
const le16 = (n: number) => [n & 255, (n >>> 8) & 255];
const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0) & 255);
const readU32 = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const type4 = (b: Uint8Array, o: number) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);

function concat(parts: (Uint8Array | number[])[]): Uint8Array {
  const n = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
const box = (type: string, ...body: (Uint8Array | number[])[]) => {
  const inner = concat(body);
  return concat([u32(8 + inner.length), ascii(type), inner]);
};

// ---------- m4a ----------
type Box = { type: string; start: number; size: number; head: number };
function boxes(b: Uint8Array, from: number, to: number): Box[] {
  const out: Box[] = [];
  let o = from;
  while (o + 8 <= to) {
    let size = readU32(b, o), head = 8;
    if (size === 1) { size = readU32(b, o + 8) * 2 ** 32 + readU32(b, o + 12); head = 16; }
    else if (size === 0) size = to - o;
    if (size < head || o + size > to) throw new Error('not an mp4 file');
    out.push({ type: type4(b, o + 4), start: o, size, head });
    o += size;
  }
  return out;
}

function ilst(t: Tags, cover?: Uint8Array): Uint8Array {
  // © is the (c) sign that starts the iTunes text atom names.
  const text = (name: string, v: string) => box(name, box('data', u32(1), u32(0), enc.encode(v)));
  const items = [
    text('©nam', t.title), text('©ART', t.artist), text('©alb', t.album),
    text('©too', t.tool), text('©day', t.date), text('©cmt', t.comment),
  ];
  if (cover && cover.length) {
    const png = cover[0] === 0x89 && cover[1] === 0x50;
    items.push(box('covr', box('data', u32(png ? 14 : 13), u32(0), cover)));
  }
  return box('ilst', ...items);
}
function udta(t: Tags, cover?: Uint8Array): Uint8Array {
  const hdlr = box('hdlr', u32(0), u32(0), ascii('mdir'), ascii('appl'), u32(0), u32(0), [0]);
  const meta = box('meta', u32(0), hdlr, ilst(t, cover));
  return box('udta', meta);
}

// Adds delta to every chunk offset (stco, co64) in a moov body copy.
function shiftOffsets(moov: Uint8Array, delta: number) {
  const walk = (from: number, to: number) => {
    for (const x of boxes(moov, from, to)) {
      const body = x.start + x.head;
      if (['trak', 'mdia', 'minf', 'stbl'].includes(x.type)) walk(body, x.start + x.size);
      else if (x.type === 'stco') {
        const n = readU32(moov, body + 4);
        for (let i = 0; i < n; i++) {
          const at = body + 8 + i * 4;
          const v = readU32(moov, at) + delta;
          moov.set(u32(v), at);
        }
      } else if (x.type === 'co64') {
        const n = readU32(moov, body + 4);
        for (let i = 0; i < n; i++) {
          const at = body + 8 + i * 8;
          const v = readU32(moov, at) * 2 ** 32 + readU32(moov, at + 4) + delta;
          moov.set([...u32(Math.floor(v / 2 ** 32)), ...u32(v >>> 0)], at);
        }
      }
    }
  };
  walk(8, moov.length);
}

export function tagM4a(file: Uint8Array, t: Tags, cover?: Uint8Array): Uint8Array {
  const top = boxes(file, 0, file.length);
  const mi = top.findIndex((x) => x.type === 'moov');
  if (mi < 0 || top[mi].head !== 8) throw new Error('no moov box');
  // A fragmented file keeps absolute offsets in its moof boxes, which are not moved here: refused, shared as recorded.
  if (top.some((x) => x.type === 'moof')) throw new Error('fragmented mp4');
  if (boxes(file, top[mi].start + 8, top[mi].start + top[mi].size).some((x) => x.type === 'mvex')) throw new Error('fragmented mp4');
  const m = top[mi];
  // The moov without any old udta, then the new one.
  const kids = boxes(file, m.start + 8, m.start + m.size).filter((x) => x.type !== 'udta');
  const body = concat([...kids.map((x) => file.subarray(x.start, x.start + x.size)), udta(t, cover)]);
  const moov = concat([u32(8 + body.length), ascii('moov'), body]);
  const delta = moov.length - m.size;
  // Audio after the moov moves by delta: its chunk offsets must too.
  const audioAfter = top.some((x, i) => i > mi && x.type === 'mdat');
  if (audioAfter && delta) shiftOffsets(moov, delta);
  return concat([file.subarray(0, m.start), moov, file.subarray(m.start + m.size)]);
}

// ---------- WAV ----------
function infoList(t: Tags): Uint8Array {
  const field = (id: string, v: string) => {
    const bytes = enc.encode(v + '\0');
    const pad = bytes.length % 2 ? [0] : [];
    return concat([ascii(id), le32(bytes.length), bytes, pad]);
  };
  const info = concat([ascii('INFO'), field('INAM', t.title), field('IART', t.artist), field('IPRD', t.album), field('ISFT', t.tool), field('ICRD', t.date), field('ICMT', t.comment)]);
  return concat([ascii('LIST'), le32(info.length), info]);
}
// The same tags put at the end of a WAV that is already made (the phone's take on the Sing screen): the sound is not touched.
export function tagWav(file: Uint8Array, t: Tags): Uint8Array {
  if (file.length < 44 || type4(file, 0) !== 'RIFF' || type4(file, 8) !== 'WAVE') throw new Error('not a WAV file');
  const out = concat([file, file.length % 2 ? [0] : [], infoList(t)]);
  out.set(le32(out.length - 8), 4);
  return out;
}
export function wavWithInfo(samples: Float32Array, sampleRate: number, t: Tags): Uint8Array {
  const list = infoList(t);
  const fmt = concat([ascii('fmt '), le32(16), le16(1), le16(1), le32(sampleRate), le32(sampleRate * 2), le16(2), le16(16)]);
  // The header and tags first, then the samples written straight into the same buffer.
  const pcmLen = samples.length * 2;
  const head = concat([ascii('RIFF'), le32(4 + fmt.length + list.length + 8 + pcmLen), ascii('WAVE'), fmt, list, ascii('data'), le32(pcmLen)]);
  const out = new Uint8Array(head.length + pcmLen);
  out.set(head, 0);
  let o = head.length;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    const s = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767);
    out[o++] = s & 255; out[o++] = (s >> 8) & 255;
  }
  return out;
}

// The tags for one take, the app's name first.
export function takeTags(title: string, at: Date, withHarmonium: boolean): Tags {
  const d = `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
  return {
    title: `Sangat Saathi practice - ${title || 'Kirtan'}`,
    artist: 'Sangat Saathi',
    album: 'Sangat Saathi practice',
    tool: 'Sangat Saathi',
    date: d,
    comment: `My own ${withHarmonium ? 'voice and harmonium' : 'voice'}, recorded in Sangat Saathi. The kirtan recording is not mixed in.`,
  };
}
