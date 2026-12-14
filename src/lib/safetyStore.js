export const REPORT_REASONS = [
  ["harassment", "Harassment or bullying"],
  ["hate", "Hate or discrimination"],
  ["harm", "Harmful or threatening content"],
  ["privacy", "Sharing private information"],
  ["spam", "Spam or scams"],
  ["other", "Something else"],
];
export function reportKey(kind, id) { return `${kind}:${id}`; }
export function createSafetyStore() {
  const empty = () => ({ saved: new Set(), hidden: new Set(), muted: new Set(), blocked: new Set(), reported: new Set(), reports: new Map() });
  let state = empty();
  let owner = null;
  const listeners = new Set();
  const notify = () => listeners.forEach(listener => listener());
  const update = (kind, value, enabled) => {
    if (!["saved", "hidden", "muted", "blocked"].includes(kind) || typeof value !== "string" || !value.trim()) throw new Error("Invalid preference.");
    if (state[kind].has(value) === enabled) return;
    const next = new Set(state[kind]);
    if (enabled) next.add(value); else next.delete(value);
    state = { ...state, [kind]: next }; notify();
  };
  return {
    snapshot: () => state,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    setOwner(id) { if (id !== owner) { owner = id; state = empty(); notify(); } },
    set: update,
    toggle(kind, value) { update(kind, value, !state[kind].has(value)); },
    report({ kind, target, reason, details = "", hidePost = false }) {
      if (!["post", "reply"].includes(kind) || !target?.id || !target.void_name || target.is_own || !REPORT_REASONS.some(([id]) => id === reason) || typeof details !== "string" || details.length > 500) throw new Error("Choose a reason and check your report.");
      const key = reportKey(kind, target.id);
      if (state.reports.has(key)) return state.reports.get(key);
      const report = { key, kind, targetId: target.id, alias: target.void_name, reason, details: details.trim(), createdAt: new Date().toISOString() };
      state = { ...state, reports: new Map(state.reports).set(key, report), reported: new Set([...state.reported, key]) };
      if (hidePost && kind === "post") state = { ...state, hidden: new Set([...state.hidden, target.id]) };
      notify();
      return report;
    },
  };
}

export function isPostVisible(post, preferences) {
  return !preferences.hidden.has(post.id) && (post.is_own || (!preferences.muted.has(post.void_name) && !preferences.blocked.has(post.void_name)));
}
export function isReplyVisible(reply, preferences) {
  return reply.is_own || (!preferences.muted.has(reply.void_name) && !preferences.blocked.has(reply.void_name));
}
