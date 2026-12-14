import { createContext, useContext } from "react";
export const SafetyContext = createContext(null);
export function useSafety() {
  const context = useContext(SafetyContext);
  if (!context) throw new Error("Safety controls need their provider.");
  return context;
}
