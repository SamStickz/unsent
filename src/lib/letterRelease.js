export function canReleaseLetter(entry, now = Date.now()) {
  if (!entry || typeof entry.content !== "string" || !entry.content.trim()) return false;
  if (!entry.unlock_at) return true;
  const unlockAt = new Date(entry.unlock_at).getTime();
  return Number.isFinite(unlockAt) && unlockAt <= now;
}

export function prepareLetterRelease(entry) {
  if (!canReleaseLetter(entry)) throw new Error("This letter isn’t ready to be released.");
  // Copy only the words and optional feeling. Never carry recipient or account metadata.
  return { content: entry.content, mood: entry.mood || "" };
}
