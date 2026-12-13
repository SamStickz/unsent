import { useSyncExternalStore } from "react";

// Session-only mock preferences. Swap this store for the account backend later.
let state = { saved: new Set(), hidden: new Set(), muted: new Set(), reported: new Set() };
const listeners = new Set();
const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => state;
export function usePostPreferences() { return useSyncExternalStore(subscribe, snapshot, snapshot); }
export function changePostPreference(kind, value) {
  const next = new Set(state[kind]);
  if (next.has(value)) next.delete(value); else next.add(value);
  state = { ...state, [kind]: next };
  listeners.forEach(listener => listener());
}
