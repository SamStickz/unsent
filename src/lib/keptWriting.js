export function isLetterSealed(entry, now = Date.now()) {
  if (!entry.unlock_at) return false;
  const date = new Date(entry.unlock_at).getTime();
  return !Number.isFinite(date) || date > now;
}

export function filterLetters(entries, { query = "", mood = "all", status = "all", sort = "newest" } = {}) {
  const search = query.trim().toLocaleLowerCase();
  return entries.filter(entry => {
    const sealed = isLetterSealed(entry);
    const searchable = `${entry.recipient || ""} ${sealed ? "" : entry.content || ""}`.toLocaleLowerCase();
    return (!search || searchable.includes(search)) && (mood === "all" || entry.mood === mood) && (status === "all" || (status === "sealed" ? sealed : !sealed));
  }).sort((a, b) => (sort === "oldest" ? 1 : -1) * (new Date(a.created_at) - new Date(b.created_at)));
}

export function createWritingExport(entries, replies, format = "txt") {
  const letters = entries.filter(entry => !isLetterSealed(entry)).map(entry => ({
    created_at: entry.created_at,
    recipient: entry.recipient || null,
    mood: entry.mood || null,
    content: entry.content,
    reflections: (replies[entry.id] || []).map(reply => ({ created_at: reply.created_at, content: reply.content })),
  }));
  if (!letters.length) throw new Error("There are no readable letters to export.");
  const date = new Date().toISOString().slice(0, 10);
  if (format === "json") return { filename: `unsent-letters-${date}.json`, type: "application/json", content: JSON.stringify({ version: 1, letters }, null, 2) };
  const content = ["Unsent · Your private letters", ...letters.map(letter => [
    `Written: ${letter.created_at}`,
    letter.recipient ? `For: ${letter.recipient}` : "",
    letter.mood ? `Feeling: ${letter.mood}` : "",
    "", letter.content,
    ...letter.reflections.map(reply => `\nReflection · ${reply.created_at}\n${reply.content}`),
  ].filter(line => line !== "").join("\n\n"))].join("\n\n────────────────────────\n\n");
  return { filename: `unsent-letters-${date}.txt`, type: "text/plain;charset=utf-8", content };
}

export function downloadWriting(file) {
  const url = URL.createObjectURL(new Blob([file.content], { type: file.type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = file.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
