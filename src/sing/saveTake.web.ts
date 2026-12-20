// Save my recording on the web: the browser downloads the take (the phone version is saveTake.ts).
export async function saveTake(uri: string, name: string): Promise<'done' | 'unavailable'> {
  try {
    const type = (await fetch(uri).then((r) => r.blob())).type || '';
    const ext = type.includes('ogg') ? 'ogg' : type.includes('mp4') ? 'm4a' : 'webm';
    const a = document.createElement('a');
    a.href = uri; a.download = `${name}.${ext}`; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    return 'done';
  } catch { return 'unavailable'; }
}
export const takeFileName = (title: string) => `${title.replace(/[^\p{L}\p{M}\p{N} ]+/gu, '').trim().slice(0, 60) || 'Kirtan'} - my singing`;
