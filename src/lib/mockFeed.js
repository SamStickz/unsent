// UI preview repository. Replace this interface with a backend adapter at launch.
// Everything is in memory; demo posts and reactions reset on a full reload.
const samples = [
  ["quiet orbit", "missing you", "I still think of things to tell you. Tiny, ordinary things. A dog on the bus. A song in the supermarket.\n\nI think that’s the part nobody prepares you for. Not the big goodbye. All the little ones after it.", 128, 12],
  ["gentle tide", "finding peace", "Today I walked past our old place and noticed the flowers instead of the front door.\n\nThat’s all. That’s the whole update.", 86, 29],
  ["distant moon", "not yet ready", "Everyone keeps asking what’s next. I’m still trying to make sense of what just happened. Is it okay if my answer is just ‘I don’t know’ for a while?", 54, 45],
  ["soft ember", "grateful now", "To the friend who sends me things even when I don’t have the energy to reply: I see every single one. You’re making the quiet less lonely.", 212, 62],
  ["wandering light", "letting go", "An unsent message is still a message I needed to write. I’m learning that getting it out and sending it are two different kinds of courage.", 97, 98],
  ["still water", "still hurting", "I miss the person I was before I had to be so understanding about everything.", 143, 131],
  ["warm dusk", "finally free", "I went out on my own this weekend. Ordered exactly what I wanted. Stayed until I felt like leaving. It was such a small thing. It felt enormous.", 65, 190],
  ["hollow sky", "just numb", "Nothing dramatic happened today. I made tea. Answered a message. Opened a window. Some days that’s what trying looks like.", 74, 260],
  ["tender rain", "finding peace", "A note to the version of me who thought we’d never get here: we still have difficult mornings. But we have good ones now, too.", 169, 340],
  ["fading echo", "missing you", "I kept your terrible playlist. I skip half the songs, but I can’t bring myself to delete it.", 41, 430],
  ["open dawn", "letting go", "I don’t need you to become the villain for me to choose a different ending.", 118, 570],
  ["lone river", "grateful now", "Somebody remembered how I take my coffee today. I didn’t realize how much I needed to feel known in a small way.", 92, 760],
];
const seededAt = Date.now();
let posts = samples.map(([void_name, mood, content, me_too, minutes], index) => ({ id: `demo-${index + 1}`, void_name, mood, content, me_too, created_at: new Date(seededAt - minutes * 60000).toISOString() }));
const reactions = new Set();
const threads = new Map([
  ["demo-1", [{ id: "reply-1", void_name: "small dawn", content: "The little goodbyes. I’ve never had words for that before.", created_at: new Date(seededAt - 300000).toISOString() }, { id: "reply-2", void_name: "distant shore", content: "I still reach for my phone sometimes. You’re not alone in this.", created_at: new Date(seededAt - 120000).toISOString() }]],
  ["demo-2", [{ id: "reply-3", void_name: "open sky", content: "That sounds like a bigger update than you think. I’m glad you saw the flowers.", created_at: new Date(seededAt - 600000).toISOString() }]],
  ["demo-4", [{ id: "reply-4", void_name: "soft rain", content: "Sending this to my friend who keeps showing up, too.", created_at: new Date(seededAt - 900000).toISOString() }]],
]);
posts.forEach(post => { post.reply_count = threads.get(post.id)?.length || 0; });
let alias = "";
let identityUserId = null;
export function setMockIdentity(userId, selectedAlias) {
  if (identityUserId && identityUserId !== userId) {
    posts = posts.filter(post => !post.is_own);
    reactions.clear();
  }
  identityUserId = userId;
  alias = selectedAlias || "";
}
function getAlias() {
  if (!identityUserId || !alias) throw new Error("Choose your account alias before entering The Void.");
  return alias;
}
export const mockFeed = {
  async load() { return { alias: getAlias(), posts: posts.map(post => ({ ...post })), reactions: new Set(reactions) }; },
  async loadPost(id) {
    const identity = getAlias();
    const post = posts.find(item => item.id === id);
    return post ? { alias: identity, post: { ...post }, reactions: new Set(reactions) } : null;
  },
  async create({ content, mood }) {
    if (!content.trim()) throw new Error("Write something first.");
    const post = { id: `preview-${crypto.randomUUID()}`, is_own: true, reply_count: 0, void_name: getAlias(), content: content.trim(), mood: mood || null, me_too: 0, created_at: new Date().toISOString() };
    posts = [post, ...posts];
    return { ...post };
  },
  async loadThread(id) {
    getAlias();
    if (!posts.some(post => post.id === id)) throw new Error("Post not found.");
    return (threads.get(id) || []).map(reply => ({ ...reply }));
  },
  async reply(id, content) {
    const post = posts.find(item => item.id === id);
    if (!post || !content.trim()) throw new Error("A post and some words are required.");
    const reply = { id: `reply-${crypto.randomUUID()}`, is_own: true, void_name: getAlias(), content: content.trim(), created_at: new Date().toISOString() };
    const thread = [...(threads.get(id) || []), reply];
    threads.set(id, thread);
    post.reply_count = thread.length;
    return { reply: { ...reply }, count: thread.length };
  },
  async react(id) {
    const post = posts.find(item => item.id === id);
    if (!post) throw new Error("Post not found.");
    const already = reactions.has(id);
    if (already) reactions.delete(id); else reactions.add(id);
    post.me_too = Math.max(0, post.me_too + (already ? -1 : 1));
    return { post: { ...post }, reactions: new Set(reactions) };
  },
};
