import ReleaseLetterDialog from "./ReleaseLetterDialog";
import { canReleaseLetter } from "../lib/letterRelease";
import { useCallback, useId, useState } from "react";
import { supabase } from "../lib/supabase";
import ShareCard from "./ShareCard";
import { useLang } from "../lib/LangContext";

export default function EntryCard({ entry, onDelete, onReply, replies = [] }) {
  const reflectionId = useId();
  const [confirming, setConfirming] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [, setReplyFocused] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const closeRelease = useCallback(() => setReleasing(false), []);
  const [sharing, setSharing] = useState(false);
  const { t } = useLang();

  const isSealed = entry.unlock_at && new Date(entry.unlock_at) > new Date();

  const formatDate = (ts) => {
    const d = new Date(ts);
    return (
      d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }) +
      " · " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    );
  };

  const formatUnlockDate = (ts) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const handleDelete = async () => {
    const { error } = await supabase
      .from("entries")
      .delete()
      .eq("id", entry.id);
    if (!error) onDelete(entry.id);
  };

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const { data, error } = await supabase
      .from("entries")
      .insert({
        content: replyContent,
        user_id: session.user.id,
        parent_id: entry.id,
        is_reply: true,
      })
      .select()
      .single();
    if (!error) {
      setReplyContent("");
      setReplying(false);
      if (onReply) onReply(data);
    }
  };

  return (
    <>


      <div className="entry-card">
        {isSealed ? (
          <div className="entry-card-sealed">
            <div className="entry-card-sealed-left">
              <span className="entry-card-seal-icon">○</span>
              <span className="entry-card-seal-label">sealed</span>
              {entry.recipient && (
                <span className="entry-card-seal-recipient">
                  for {entry.recipient}
                </span>
              )}
              <span className="entry-card-seal-date">
                written {formatDate(entry.created_at)}
              </span>
              <span className="entry-card-seal-opens">
                opens {formatUnlockDate(entry.unlock_at)}
              </span>
            </div>
            {!confirming ? (
              <button
                className="entry-card-action-btn entry-card-release"
                onClick={() => setConfirming(true)}
              >
                Delete
              </button>
            ) : (
              <div className="entry-card-confirm">
                <span className="entry-card-confirm-text">Delete this letter?</span>
                <button
                  className="entry-card-confirm-yes"
                  onClick={handleDelete}
                >
                  yes
                </button>
                <button
                  className="entry-card-confirm-no"
                  onClick={() => setConfirming(false)}
                >
                  no
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {entry.recipient && (
              <p className="entry-card-recipient">
                for <span>{entry.recipient}</span>
              </p>
            )}
            <p className="entry-card-content">{entry.content}</p>
            {entry.mood && (
              <span className="entry-card-mood">{entry.mood}</span>
            )}

            <div className="entry-card-meta">
              <span className="entry-card-date">
                {formatDate(entry.created_at)}
              </span>
              <div className="entry-card-actions">
                {!confirming ? (
                  <>
                    <button type="button" className="entry-card-action-btn entry-card-share-copy" disabled={!canReleaseLetter(entry)} onClick={() => { setReleasing(true); setReplying(false); }}>Release this letter</button>
                    <button
                      className="entry-card-action-btn"
                      onClick={() => setSharing(true)}
                    >
                      Export card
                    </button>
                    <button
                      className="entry-card-action-btn"
                      onClick={() => {
                        setReplying(!replying);
                        setConfirming(false);
                      }}
                    >
                      {replying ? t.cancel : "Reflect"}
                    </button>
                    <button
                      className="entry-card-action-btn entry-card-release"
                      onClick={() => setConfirming(true)}
                    >
                      Delete
                    </button>
                  </>
                ) : (
                  <div className="entry-card-confirm">
                    <span className="entry-card-confirm-text">
                      Delete this letter?
                    </span>
                    <button
                      className="entry-card-confirm-yes"
                      onClick={handleDelete}
                    >
                      yes
                    </button>
                    <button
                      className="entry-card-confirm-no"
                      onClick={() => setConfirming(false)}
                    >
                      no
                    </button>
                  </div>
                )}
              </div>
            </div>

            {replying && (
              <div className="reply-compose">
                <label className="reply-compose-label" htmlFor={reflectionId}>Your private reflection</label>
                <textarea
                  id={reflectionId}
                  className="reply-textarea"
                  placeholder={t.reply_placeholder}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  onFocus={() => setReplyFocused(true)}
                  onBlur={() => setReplyFocused(false)}
                  autoFocus
                />
                <div className="reply-footer">
                  <button
                    className="reply-cancel"
                    onClick={() => {
                      setReplying(false);
                      setReplyContent("");
                    }}
                  >
                    cancel
                  </button>
                  <button
                    className="reply-send"
                    onClick={handleReply}
                    disabled={!replyContent.trim()}
                  >
                    keep this too
                  </button>
                </div>
              </div>
            )}

            {replies.length > 0 && (
              <div className="replies-list">
                {replies.map((reply) => (
                  <div key={reply.id} className="reply-item">
                    <p className="reply-item-label">you, later</p>
                    <p className="reply-item-content">{reply.content}</p>
                    <p className="reply-item-date">
                      {formatDate(reply.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {releasing && <ReleaseLetterDialog entry={entry} onClose={closeRelease} />}
      {sharing && <ShareCard entry={entry} onClose={() => setSharing(false)} />}
    </>
  );
}
