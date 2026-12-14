export function createDraftStore(getStorage = () => globalThis.sessionStorage) {
  let owner = null;
  const memory = new Map();
  const prefix = () => `unsent:drafts:${owner}:`;
  const clear = () => {
    memory.clear();
    if (!owner) return;
    try {
      const storage = getStorage();
      const keys = [];
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        if (key?.startsWith(prefix())) keys.push(key);
      }
      keys.forEach(key => storage.removeItem(key));
    } catch { /* Memory-only drafts still work if storage is blocked. */ }
  };
  return {
    setOwner(id) { if (owner !== id) { clear(); owner = id || null; } },
    read(key, fallback) {
      if (memory.has(key)) return memory.get(key);
      if (owner) try {
        const value = getStorage().getItem(prefix() + key);
        if (value !== null) {
          const parsed = JSON.parse(value);
          const valid = fallback === null ? parsed === null || typeof parsed === "string" : typeof parsed === typeof fallback;
          if (valid) { memory.set(key, parsed); return parsed; }
        }
      } catch { /* Ignore unavailable or damaged storage. */ }
      return fallback;
    },
    write(key, value) {
      memory.set(key, value);
      if (!owner) return false;
      try { getStorage().setItem(prefix() + key, JSON.stringify(value)); return true; }
      catch { return false; }
    },
    persisted(key) {
      if (!owner || !memory.has(key)) return false;
      try { return getStorage().getItem(prefix() + key) === JSON.stringify(memory.get(key)); }
      catch { return false; }
    },
    clear,
  };
}
export const draftStore = createDraftStore();
