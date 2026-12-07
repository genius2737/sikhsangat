export const router = { push: (u) => { (globalThis.__pushed ??= []).push(u); if (globalThis.__pushThrows) throw new Error('x'); } };
