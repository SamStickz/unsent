import { useTranslate } from "../lib/LangContext";
import { usePostPreferences } from "../lib/postPreferences";
import { isReplyVisible } from "../lib/safetyStore";
import SafetyMenu from "./SafetyMenu";
import { Link } from "react-router-dom";
import { useDraftField } from "../lib/drafts";
import { useEffect, useRef, useState } from "react";
import { mockFeed } from "../lib/mockFeed";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";

export default function ConversationReplies({ postId, alias, onCountChange }) {
  const tr = useTranslate();
  const preferences = usePostPreferences();
  const [replies, setReplies] = useState([]);
  const [content, setContent, draftStatus] = useDraftField(`reply.${postId}`, "");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sort, setSort] = useState("oldest");
  const [attempt, setAttempt] = useState(0);
  const submitting = useRef(false);
  useEffect(() => {
    let active = true;
    mockFeed.loadThread(postId).then(data => { if (active) { setReplies(data); setLoading(false); } }).catch(() => { if (active) { setLoadError("Couldn’t load the replies."); setLoading(false); } });
    return () => { active = false; };
  }, [postId, attempt]);
  const submit = async event => {
    event.preventDefault();
    if (!content.trim() || content.length > 2000 || submitting.current || loading || loadError) return;
    submitting.current = true; setSending(true); setError(""); setSuccess("");
    try {
      const result = await mockFeed.reply(postId, content);
      setReplies(previous => [...previous, result.reply]); setContent(""); onCountChange?.(result.count); setSuccess("Your reply was added.");
    } catch { setError("Your reply wasn’t added. Your draft is still here—please try again."); }
    finally { submitting.current = false; setSending(false); }
  };
  const visibleReplies = replies.filter(reply => isReplyVisible(reply, preferences));
  const hiddenCount = replies.length - visibleReplies.length;
  const orderedReplies = [...visibleReplies].sort((a, b) => (sort === "oldest" ? 1 : -1) * (new Date(a.created_at) - new Date(b.created_at)));
  return <section className="conversation-replies" id="conversation" aria-label={tr("Conversation replies")}>
    <div className="replies-heading"><div><span className="eyebrow">{tr("A LITTLE UNDERSTANDING")}</span><h2>{tr("Replies ")}<span>{replies.length}</span></h2></div><label htmlFor={`reply-order-${postId}`}><span className="sr-only">{tr("Reply order")}</span><select id={`reply-order-${postId}`} value={sort} onChange={event => setSort(event.target.value)}><option value="oldest">{tr("Oldest first")}</option><option value="newest">{tr("Newest first")}</option></select></label></div>
    <form className="conversation-compose" onSubmit={submit} aria-busy={sending}><div className="reply-as"><AliasAvatar alias={alias} size={30} /><span>{tr("Replying as ")}<strong>{alias}</strong></span></div><label htmlFor={`reply-${postId}`}>{tr("Leave a kind word")}</label><textarea id={`reply-${postId}`} value={content} maxLength={2000} disabled={sending} onChange={event => { setContent(event.target.value); setSuccess(""); }} placeholder={tr("Sometimes ‘I understand’ is enough.")} aria-describedby={`reply-hint-${postId}`} /><div className="conversation-compose-footer"><small id={`reply-hint-${postId}`}>{content.length}{tr("/2000 · Shared under your alias")}</small><button className="primary-button" type="submit" disabled={loading || !!loadError || sending || !content.trim() || content.length > 2000}>{sending ? tr("Adding…") : tr("Add reply")}<Icon name="arrow" size={15} /></button></div>{content.trim() && <p className="reply-draft-note">{draftStatus === "memory" ? tr("Draft stays in memory. Refresh recovery is unavailable.") : tr("Draft saved in this browser tab.")}</p>}</form>
    {error && <p className="inline-error" role="alert">{tr(error)}</p>}{success && <p className="reply-success" role="status">{tr(success)}</p>}
    {hiddenCount > 0 && <p className="replies-hidden-note">{hiddenCount} {hiddenCount === 1 ? tr("reply is") : tr("replies are")}{tr(" hidden by your feed controls. ")}<Link to="/app/safety">{tr("Manage controls")}</Link></p>}
    {loading ? <p className="reply-empty" role="status">{tr("Listening for replies…")}</p> : loadError ? <div className="reply-empty"><p role="alert">{tr(loadError)}</p><button className="quiet-link" onClick={() => { setLoading(true); setLoadError(""); setAttempt(value => value + 1); }}>{tr("Try again")}</button></div> : !visibleReplies.length ? <div className="reply-empty"><Icon name="message" size={25} /><h3>{hiddenCount ? tr("No replies to show.") : tr("The conversation can start with you.")}</h3><p>{hiddenCount ? tr("Your feed controls are hiding the replies in this conversation.") : tr("No replies yet. A little understanding is welcome here.")}</p></div> : <div className="conversation-thread">{orderedReplies.map(reply => <article className="conversation-reply" key={reply.id}><AliasAvatar alias={reply.void_name} size={32} /><div><header><h3>{reply.void_name}{reply.is_own && <span>{tr("You")}</span>}</h3><time dateTime={reply.created_at}>{new Date(reply.created_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time><SafetyMenu target={reply} kind="reply" /></header><p>{reply.content}</p></div></article>)}</div>}
  </section>;
}
