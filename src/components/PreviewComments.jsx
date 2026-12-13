import { useDraftField } from "../lib/drafts";
import { useEffect, useState } from "react";
import { mockFeed } from "../lib/mockFeed";

export default function PreviewComments({ postId, onCountChange }) {
  const [replies, setReplies] = useState([]);
  const [content, setContent] = useDraftField(`reply.${postId}`, "");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    mockFeed.loadThread(postId).then(data => {
      if (active) { setReplies(data); setLoading(false); }
    }).catch(() => { if (active) { setError("The preview replies couldn’t load."); setLoading(false); } });
    return () => { active = false; };
  }, [postId]);
  const submit = async event => {
    event.preventDefault();
    if (!content.trim() || sending) return;
    setSending(true); setError("");
    try {
      const result = await mockFeed.reply(postId, content);
      setReplies(previous => [...previous, result.reply]); setContent(""); onCountChange(result.count);
    } catch { setError("Your reply wasn’t added. Please try again."); }
    finally { setSending(false); }
  };
  return <section className="preview-comments" id={`comments-${postId}`} aria-label="Replies">
    <h4>A little understanding</h4><p className="thread-disclosure">Development data · Replies reset on reload.</p>
    {loading ? <p role="status">Loading replies…</p> : replies.length === 0 ? <p className="thread-empty">No replies yet. You can leave a kind word.</p> : <div className="thread-list">{replies.map(reply => <article key={reply.id}><h5>{reply.void_name}</h5><p>{reply.content}</p></article>)}</div>}
    <form onSubmit={submit}><label htmlFor={`reply-${postId}`}>Leave a kind word</label><textarea id={`reply-${postId}`} value={content} maxLength={2000} onChange={event => setContent(event.target.value)} placeholder="Sometimes ‘I understand’ is enough." /><div><small>Shared under your alias.</small><button type="submit" disabled={sending || !content.trim()}>{sending ? "Adding…" : "Add reply"}</button></div></form>
    {error && <p role="alert">{error}</p>}
  </section>;
}
