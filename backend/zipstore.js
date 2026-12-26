// A small .zip writer: files are stored, not squeezed (method 0), with one fixed date, so the same files always give the
// same bytes on every computer. Names are UTF-8. Zero dependencies; used by affirmwindows.js, tested by affirmwindows.test.js.
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const b of buf) c = TABLE[(c ^ b) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
const DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // 1 January 2026, 00:00

// files: [{ name: 'folder/file.txt', data: Buffer }] -> the .zip as one Buffer.
function zip(files) {
  const parts = [], central = [];
  let at = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8'), crc = crc32(f.data), size = f.data.length;
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0);       // version needed: 2.0
    common.writeUInt16LE(0x0800, 2);   // names are UTF-8
    common.writeUInt16LE(0, 4);        // stored
    common.writeUInt16LE(0, 6);        // time
    common.writeUInt16LE(DATE, 8);
    common.writeUInt32LE(crc, 10);
    common.writeUInt32LE(size, 14);
    common.writeUInt32LE(size, 18);
    common.writeUInt16LE(name.length, 22);
    common.writeUInt16LE(0, 24);
    parts.push(Buffer.from('PK\x03\x04', 'latin1'), common, name, f.data);
    const rest = Buffer.alloc(14);
    rest.writeUInt32LE(at, 10);        // where this file starts (comment, disk and attributes stay 0)
    central.push(Buffer.from('PK\x01\x02', 'latin1'), Buffer.from([20, 0]), common, rest, name);
    at += 30 + name.length + size;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4);
  end.writeUInt16LE(files.length, 6);
  end.writeUInt32LE(dir.length, 8);
  end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, dir, Buffer.from('PK\x05\x06', 'latin1'), end]);
}

module.exports = { zip, crc32 };
