import { useState } from "react";

// Keep unfinished words across navigation without storing them on disk.
const drafts = new Map();
export function useDraftField(key, fallback) {
  const [value, setValue] = useState(() => drafts.has(key) ? drafts.get(key) : fallback);
  const update = next => {
    drafts.set(key, next);
    setValue(next);
  };
  return [value, update];
}
export function clearDrafts() { drafts.clear(); }
