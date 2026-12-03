/** Lets a full screen render inside another screen (the Home hub tabs) without its own top bar, back button or safe-area top inset. */
import { createContext, useContext } from 'react';
const Ctx = createContext(false);
export const EmbedProvider = Ctx.Provider;
export const useEmbedded = () => useContext(Ctx);
