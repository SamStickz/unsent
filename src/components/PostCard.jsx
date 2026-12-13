import { usePostPreferences, changePostPreference } from "../lib/postPreferences";
import { useEffect, useRef, useState } from "react";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";
import PreviewComments from "./PreviewComments";

function timeAgo(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(timestamp)) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
  return new Date(timestamp).toLocaleDateString("en", { month: "short", day: "numeric" });
}
export default function PostCard({ post, reacted, reacting, onReact, threadOpen, onThread, onReplyCount }) {
  const preferences = usePostPreferences();
  const options = useRef(null);
  const optionsTrigger = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = event => { if (!options.current?.contains(event.target)) setMenuOpen(false); };
    const escape = event => { if (event.key === "Escape") { setMenuOpen(false); optionsTrigger.current?.focus(); } };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("keydown", escape); };
  }, [menuOpen]);
  const long = post.content.length > 420;
  return <article className="post-card" id={`post-${post.id}`}>
    <header className="post-card-header"><AliasAvatar alias={post.void_name} /><div className="post-identity"><h3>{post.void_name || "quiet stranger"}</h3><span>{post.is_own ? "your words" : "a voice in The Void"}<i>·</i><time dateTime={post.created_at}>{timeAgo(post.created_at)}</time></span></div>{post.mood && <span className="post-feeling"><i />{post.mood}</span>}</header>
    <p className="post-words">{long && !expanded ? `${post.content.slice(0, 420)}…` : post.content}</p>
    {long && <button className="read-more" onClick={() => setExpanded(value => !value)}>{expanded ? "Read less" : "Read more"}</button>}
    <footer className="post-card-actions"><button className={reacted ? "is-reacted" : ""} disabled={reacting} aria-pressed={reacted} onClick={() => onReact(post)}><Icon name="heart" size={16} /><span>Me too</span><b>{post.me_too || 0}</b></button><button aria-expanded={threadOpen} aria-controls={threadOpen ? `comments-${post.id}` : undefined} onClick={onThread}><Icon name="message" size={16} /><span>{post.reply_count === 1 ? "1 reply" : `${post.reply_count || 0} replies`}</span></button><button className={preferences.saved.has(post.id) ? "is-reacted" : ""} aria-pressed={preferences.saved.has(post.id)} aria-label={preferences.saved.has(post.id) ? "Unsave post" : "Save post"} onClick={() => changePostPreference("saved", post.id)}><Icon name="bookmark" size={16} /><span className="save-post-label">{preferences.saved.has(post.id) ? "Saved" : "Save"}</span></button><div className="post-options" ref={options}><button ref={optionsTrigger} className="icon-button" aria-label="Post options" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}><Icon name="more" size={17} /></button>{menuOpen && <div className="post-options-panel"><button onClick={() => { changePostPreference("hidden", post.id); setMenuOpen(false); }}>Hide this post</button>{!post.is_own && <button onClick={() => { changePostPreference("muted", post.void_name); setMenuOpen(false); }}>Mute {post.void_name}</button>}<button disabled={preferences.reported.has(post.id)} onClick={() => { changePostPreference("reported", post.id); setNotice("Report marked in this demo only. Nothing is sent to a moderation team yet."); setMenuOpen(false); }}>{preferences.reported.has(post.id) ? "Marked as reported (demo)" : "Report (demo)"}</button></div>}</div></footer>
    {notice && <p className="post-notice" role="status">{notice}</p>}
    {threadOpen && <PreviewComments postId={post.id} onCountChange={onReplyCount} />}
  </article>;
}
