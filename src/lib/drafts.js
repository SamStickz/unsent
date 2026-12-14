import { useState } from "react";
import { draftStore } from "./draftStore";

// Account-scoped, browser-tab drafts. Nothing is sent to the writing backend.
export function useDraftField(key, fallback) {
  const [value, setValue] = useState(() => draftStore.read(key, fallback));
  const [status, setStatus] = useState(() => draftStore.persisted(key) ? "saved" : "memory");
  const update = next => {
    setStatus(draftStore.write(key, next) ? "saved" : "memory");
    setValue(next);
  };
  return [value, update, status];
}
export function clearDrafts() { draftStore.clear(); }
export function setDraftOwner(id) { draftStore.setOwner(id); }
