import { useTranslate } from "../lib/LangContext";
import { useSafety } from "../lib/SafetyContext";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import PostCard from "../components/PostCard";
import ConversationReplies from "../components/PreviewComments";
import Icon from "../components/Icon";
import { mockFeed } from "../lib/mockFeed";
import { usePostPreferences, setPostPreference } from "../lib/postPreferences";
import { conversationSourceLabel, safeConversationSource } from "../lib/conversationNavigation";
import "../styles/conversation.css";

export default function PostDetail() {
  const tr = useTranslate();
  const { postId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const preferences = usePostPreferences();
  const { openSafety } = useSafety();
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [reacting, setReacting] = useState(false);
  const [reactionError, setReactionError] = useState("");
  const from = safeConversationSource(location.state?.from);
  const current = result?.id === postId ? result : null;
  useEffect(() => {
    let active = true;
    mockFeed.loadPost(postId).then(data => { if (active) setResult({ id: postId, data }); }).catch(() => { if (active) setResult({ id: postId, error: true }); });
    return () => { active = false; };
  }, [postId, attempt]);

  const loadedPostId = current?.data?.post.id;
  useEffect(() => {
    if (!loadedPostId || location.hash !== "#conversation") return;
    const frame = requestAnimationFrame(() => document.getElementById("conversation")?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [loadedPostId, location.hash]);

  const react = async post => {
    if (reacting) return;
    setReacting(true); setReactionError("");
    try {
      const next = await mockFeed.react(post.id);
      setResult(previous => previous?.id === post.id ? { ...previous, data: { ...previous.data, post: next.post, reactions: next.reactions } } : previous);
    } catch { setReactionError("That reaction didn’t save. Please try again."); }
    finally { setReacting(false); }
  };
  const focusReply = () => {
    const input = document.getElementById(`reply-${postId}`);
    input?.focus();
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const back = <button type="button" className="conversation-back" onClick={() => from ? navigate(-1) : navigate("/app/void", { replace: true })}><Icon name="arrow" size={17} />{tr("Back to ")}{tr(conversationSourceLabel(from))}</button>;
  if (!current) return <div className="conversation-page">{back}<div className="conversation-loading" role="status">{tr("Opening the conversation…")}<div /><div /></div></div>;
  if (current.error) return <div className="conversation-page">{back}<section className="conversation-unavailable"><Icon name="message" size={30} /><h1>{tr("Couldn’t open this conversation.")}</h1><p>{tr("Please try again. Your writing hasn’t changed.")}</p><button className="primary-button" onClick={() => { setResult(null); setAttempt(value => value + 1); }}>{tr("Try again")}</button></section></div>;
  if (!current.data) return <div className="conversation-page">{back}<section className="conversation-unavailable"><Icon name="message" size={30} /><h1>{tr("This conversation isn’t here.")}</h1><p>{tr("The link may be incorrect, or a demo post may have disappeared after a refresh.")}</p><Link className="primary-button" to="/app/void">{tr("Explore The Void")}<Icon name="arrow" size={16} /></Link></section></div>;
  const { post, alias, reactions } = current.data;
  const hidden = preferences.hidden.has(post.id);
  const muted = !post.is_own && preferences.muted.has(post.void_name);
  const blocked = !post.is_own && preferences.blocked.has(post.void_name);
  if (hidden || muted || blocked) return <div className="conversation-page">{back}<section className="conversation-unavailable"><Icon name="moon" size={30} /><h1>{blocked ? tr("You’ve blocked this alias in the demo.") : muted ? tr("You’ve muted this voice.") : tr("You’ve hidden this post.")}</h1><p>{tr("Your feed controls are hiding this conversation. You can manage them in Profile.")}</p><button className="primary-button" onClick={() => { if (blocked) openSafety("unblock", post); else if (muted) openSafety("unmute", post); else setPostPreference("hidden", post.id, false); }}>{blocked ? tr("Review unblock") : muted ? tr("Review unmute") : tr("Restore this post")}</button><Link className="quiet-link safety-manage-link" to="/app/safety">{tr("Manage controls")}</Link></section></div>;
  return <div className="conversation-page">{back}<div className="conversation-layout"><div className="conversation-main">
    <header className="conversation-title"><span className="eyebrow">{tr("THE VOID")}</span><h1>{tr("Conversation")}</h1><p>{tr("A little room to hear each other.")}</p></header>
    <PostCard post={post} detail reacted={reactions.has(post.id)} reacting={reacting} onReact={react} onThread={focusReply} />
    {reactionError && <p className="inline-error" role="alert">{tr(reactionError)}</p>}
    <ConversationReplies key={post.id} postId={post.id} alias={alias} onCountChange={count => setResult(previous => previous?.id === post.id ? { ...previous, data: { ...previous.data, post: { ...previous.data.post, reply_count: count } } } : previous)} />
    <p className="conversation-demo">{tr("Demo conversation · Posts and replies reset on reload. Unfinished replies stay in this browser tab.")}</p>
  </div><aside className="conversation-aside"><Icon name="heart" size={22} /><h2>{tr("A kind word goes a long way.")}</h2><p>{tr("Share from your own experience. Leave real names out of it. You don’t need to have an answer to help someone feel heard.")}</p><Link to="/app">{tr("Some words can stay private.")}<Icon name="lock" size={14} /></Link></aside></div></div>;
}
