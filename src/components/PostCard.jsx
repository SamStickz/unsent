import { usePostPreferences, changePostPreference } from "../lib/postPreferences";
import SafetyMenu from "./SafetyMenu";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";
import { Link, useLocation } from "react-router-dom";
import { postPath, rememberFeedPosition } from "../lib/conversationNavigation";

function timeAgo(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(timestamp)) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
  return new Date(timestamp).toLocaleDateString("en", { month: "short", day: "numeric" });
}
export default function PostCard({ post, reacted, reacting, onReact, onThread, detail = false }) {
  const location = useLocation();
  const source = location.pathname + location.search;
  const rememberSource = () => rememberFeedPosition(source, window.scrollY);
  const preferences = usePostPreferences();
  const long = post.content.length > 420;
  return <article className="post-card" id={`post-${post.id}`}>
    <header className="post-card-header"><AliasAvatar alias={post.void_name} /><div className="post-identity"><h3>{post.void_name || "quiet stranger"}</h3><span>{post.is_own ? "your words" : "a voice in The Void"}<i>·</i><time dateTime={post.created_at}>{timeAgo(post.created_at)}</time></span></div>{post.mood && <span className="post-feeling"><i />{post.mood}</span>}</header>
    <p className="post-words">{detail ? post.content : <Link className="post-conversation-link" to={postPath(post.id)} state={{ from: source }} onClick={rememberSource} aria-label={`Read the post by ${post.void_name}`}>{long ? `${post.content.slice(0, 420)}…` : post.content}</Link>}</p>
    {!detail && <Link className="read-more" to={postPath(post.id)} state={{ from: source }} onClick={rememberSource}>{long ? "Read full post" : "Open conversation"}<Icon name="arrow" size={13} /></Link>}
    <footer className="post-card-actions"><button className={reacted ? "is-reacted" : ""} disabled={reacting} aria-pressed={reacted} onClick={() => onReact(post)}><Icon name="heart" size={16} /><span>Me too</span><b>{post.me_too || 0}</b></button>{detail ? <button onClick={onThread}><Icon name="message" size={16} /><span>Reply</span><b>{post.reply_count || 0}</b></button> : <Link className="post-replies-link" to={`${postPath(post.id)}#conversation`} state={{ from: source }} onClick={rememberSource}><Icon name="message" size={16} /><span>{post.reply_count === 1 ? "1 reply" : `${post.reply_count || 0} replies`}</span></Link>}<button className={preferences.saved.has(post.id) ? "is-reacted" : ""} aria-pressed={preferences.saved.has(post.id)} aria-label={preferences.saved.has(post.id) ? "Unsave post" : "Save post"} onClick={() => changePostPreference("saved", post.id)}><Icon name="bookmark" size={16} /><span className="save-post-label">{preferences.saved.has(post.id) ? "Saved" : "Save"}</span></button><SafetyMenu target={post} /></footer>
  </article>;
}
