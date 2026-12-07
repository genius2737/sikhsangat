const s = (globalThis.__store ??= new Map());
export default {
  getItem: async (k) => { if (globalThis.__storeFail) throw new Error('x'); return s.has(k) ? s.get(k) : null; },
  setItem: async (k, v) => { if (globalThis.__storeFail) throw new Error('x'); s.set(k, v); },
};
