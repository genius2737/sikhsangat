import { createContext, useContext } from 'react';

// Lets something deep in a screen (a game's Next button) take the screen's scroll back to the top.
// Screen (src/ui.tsx) provides it; a screen with its own ScrollView provides it itself.
export const ScrollTop = createContext<() => void>(() => {});
export const useScrollTop = () => useContext(ScrollTop);
