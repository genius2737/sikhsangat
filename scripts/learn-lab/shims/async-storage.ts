declare const globalThis: any;
const S = () => globalThis.__lab.storage as Map<string, string>;
const api = {
  getItem: async (k: string) => S().get(k) ?? null,
  setItem: async (k: string, v: string) => { if (S().get(k) !== v) { S().set(k, v); globalThis.__lab.call('store', k); } },
  removeItem: async (k: string) => { S().delete(k); globalThis.__lab.call('store', k); },
  multiGet: async (ks: string[]) => ks.map((k) => [k, S().get(k) ?? null]),
  multiSet: async (kv: [string, string][]) => { for (const [k, v] of kv) await api.setItem(k, v); },
  multiRemove: async (ks: string[]) => { ks.forEach((k) => S().delete(k)); }, getAllKeys: async () => [...S().keys()], clear: async () => S().clear(),
};
export default api;
