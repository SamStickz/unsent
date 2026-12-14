// Aliases are chosen once. There is no frontend flow for renaming an account.
export function aliasMetadata(alias) {
  if (typeof alias !== "string" || !alias.trim()) throw new Error("Choose an alias first.");
  return { void_name: alias.trim() };
}
