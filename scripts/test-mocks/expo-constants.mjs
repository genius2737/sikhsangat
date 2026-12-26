// Fake expo-constants: a test sets globalThis.__projectId to give the build an Expo project number.
export default { get expoConfig() { return { extra: globalThis.__projectId ? { eas: { projectId: globalThis.__projectId } } : {} }; } };
