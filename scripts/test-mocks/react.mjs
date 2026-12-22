const f = () => { throw new Error('hooks are not used in these tests'); };
export const useCallback = f, useEffect = f, useRef = f, useState = f, useSyncExternalStore = f;
