import { useSyncExternalStore } from "react";
import { createSafetyStore } from "./safetyStore";

// Session-only mock preferences. Swap this store for the account backend later.
const store = createSafetyStore();
export function usePostPreferences() { return useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot); }
export function changePostPreference(kind, value) { store.toggle(kind, value); }
export function setPostPreference(kind, value, enabled) { store.set(kind, value, enabled); }
export function recordDemoReport(report) { return store.report(report); }
export function setPostPreferenceOwner(id) { store.setOwner(id); }
