const sources = new Map();
const allowed = new Set(["/app/home", "/app/void", "/app/saved", "/app/posts", "/app/entries", "/app/safety"]);

export function postPath(id) { return `/app/void/post/${encodeURIComponent(id)}`; }
export function safeConversationSource(value) {
  if (typeof value !== "string" || !value.startsWith("/app/") || /[\\\r\n]/.test(value)) return null;
  const url = new URL(value, "https://unsent.local");
  return url.origin === "https://unsent.local" && allowed.has(url.pathname) ? url.pathname + url.search : null;
}
export function rememberFeedPosition(path, position) {
  if (safeConversationSource(path)) sources.set(path, Math.max(0, position));
}
export function getFeedPosition(path) { return sources.get(path) || 0; }
export function conversationSourceLabel(path) {
  const pathname = (safeConversationSource(path) || "/app/void").split("?")[0];
  return ({ "/app/home": "Home", "/app/saved": "saved posts", "/app/posts": "your posts", "/app/entries": "Keep", "/app/safety": "safety controls" })[pathname] || "The Void";
}
