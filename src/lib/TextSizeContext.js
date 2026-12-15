import { createContext, useContext } from "react";
export const TEXT_SIZES = [100, 125, 150, 200];
export const TextSizeContext = createContext(null);
export function useTextSize() { return useContext(TextSizeContext); }
