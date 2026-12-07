export const openLink = (u) => { (globalThis.__opened ??= []).push(u); return true; };
