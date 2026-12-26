export const Platform = { get OS() { return globalThis.__os ?? 'android'; } };
export const AppState = { addEventListener: () => ({ remove: () => {} }) };
