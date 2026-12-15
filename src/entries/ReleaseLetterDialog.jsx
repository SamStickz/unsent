import { useTranslate } from "../lib/LangContext";
import { postPath } from "../lib/conversationNavigation";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AliasAvatar from "../components/AliasAvatar";
import Icon from "../components/Icon";
import { mockFeed } from "../lib/mockFeed";
import { canReleaseLetter, prepareLetterRelease } from "../lib/letterRelease";
import { t as translations } from "../lib/lang";
import "../styles/release-letter.css";

export default function ReleaseLetterDialog({ entry, onClose }) {
  const tr = useTranslate();
  const [draft, setDraft] = useState(() => prepareLetterRelease(entry));
  const [alias, setAlias] = useState(null);
  const [identityError, setIdentityError] = useState(false);
  const [identityAttempt, setIdentityAttempt] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(null);
  const [error, setError] = useState("");
  const dialog = useRef(null);
  const heading = useRef(null);
  const submitting = useRef(false);
  const titleId = useId();
  const contentId = useId();
  const moodId = useId();


  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    let active = true;
    mockFeed.load().then(data => {
      if (active) { setAlias(data.alias); setIdentityError(false); }
    }).catch(() => { if (active) setIdentityError(true); });
    return () => { active = false; };
  }, [identityAttempt]);

  useEffect(() => {
    if (!posted) return;
    dialog.current?.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, [posted]);

  useEffect(() => {
    const back = event => {
      event.preventDefault();
      if (!submitting.current) onClose();
    };
    window.addEventListener("unsent:back", back);
    return () => window.removeEventListener("unsent:back", back);
  }, [onClose]);

  const post = async event => {
    event.preventDefault();
    if (submitting.current || posted || !alias || !confirmed || !draft.content.trim()) return;
    if (!canReleaseLetter(entry)) { setError("This letter is sealed or unavailable. It hasn’t been shared."); return; }
    submitting.current = true;
    setPosting(true); setError("");
    try {
      const result = await mockFeed.create({ content: draft.content, mood: draft.mood || null });
      setPosted(result);
    } catch { setError("Couldn’t post your copy. Your edits are still here, and your private letter is unchanged."); }
    finally { submitting.current = false; setPosting(false); }
  };

  return <dialog ref={dialog} className="release-dialog" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); if (!submitting.current) onClose(); }}>
    <div className="release-dialog-inner">
      <header className="release-heading"><div><span className="eyebrow">{posted ? tr("A LITTLE RELEASE") : tr("PRIVATE LETTER → SHARED COPY")}</span><h2 id={titleId} ref={heading} tabIndex={-1}>{posted ? tr("Your words are in The Void.") : tr("Release this letter")}</h2></div><button type="button" className="icon-button" aria-label={tr("Close release review")} disabled={posting} onClick={onClose} autoFocus><Icon name="close" /></button></header>
      {posted ? <div className="release-success">
        <div className="release-identity"><AliasAvatar alias={posted.void_name} /><div><strong>{posted.void_name}</strong><span>{tr("Your generated alias")}</span></div></div>
        <p role="status">{tr("A copy has been added to the demo feed. Your original letter is still private in Keep.")}</p>
        <blockquote>{posted.content}</blockquote>
        <p className="release-demo">{tr("This is a demo post. It will disappear on reload.")}</p>
        <div className="release-actions"><button type="button" className="quiet-link" onClick={onClose}>{tr("Back to Keep")}</button><Link className="primary-button" to={postPath(posted.id)} state={{ from: "/app/entries" }} onClick={onClose}>{tr("View post ")}<Icon name="arrow" size={16} /></Link></div>
      </div> : <form onSubmit={post} aria-busy={posting}>
        <p className="release-description">{tr("Some words are ready to leave the page. Review this copy and make it yours before sharing.")}</p>
        <div className="release-private-note"><Icon name="lock" size={18} /><p>{tr("Your original stays private in Keep. Its recipient, date, and private reflections aren’t included in this post.")}</p></div>
        <label className="release-field-label" htmlFor={contentId}>{tr("The words you’ll share")}</label>
        <textarea id={contentId} value={draft.content} required disabled={posting} onChange={event => { setDraft(previous => ({ ...previous, content: event.target.value })); setConfirmed(false); }} aria-describedby={`${contentId}-hint`} />
        <p id={`${contentId}-hint`} className="release-hint">{tr("Remove names or details you don’t want others to see.")}</p>
        <label className="release-field-label" htmlFor={moodId}>{tr("Feeling (optional)")}</label>
        <select id={moodId} value={draft.mood} disabled={posting} onChange={event => { setDraft(previous => ({ ...previous, mood: event.target.value })); setConfirmed(false); }}><option value="">{tr("No feeling label")}</option>{[...new Set([...translations.en.moods, ...(draft.mood ? [draft.mood] : [])])].map(mood => <option key={mood} value={mood}>{tr(mood)}</option>)}</select>
        <div className="release-identity">{alias && <AliasAvatar alias={alias} />}<div><span>{tr("Will be shared under")}</span><strong>{alias || (identityError ? tr("Alias unavailable") : tr("Finding your alias…"))}</strong></div>{identityError && <button type="button" className="quiet-link" onClick={() => { setIdentityError(false); setIdentityAttempt(attempt => attempt + 1); }}>{tr("Try again")}</button>}</div>
        <label className="release-consent"><input type="checkbox" checked={confirmed} disabled={posting} onChange={event => setConfirmed(event.target.checked)} /><span>{tr("I’ve reviewed this copy and want to share it in The Void.")}</span></label>
        <p className="release-demo">{tr("Demo only · No public backend is connected. Posts reset on reload.")}</p>
        {error && <p className="release-error" role="alert">{tr(error)}</p>}
        <footer className="release-actions"><button type="button" className="quiet-link" disabled={posting} onClick={onClose}>{tr("Keep it private")}</button><button type="submit" className="primary-button" disabled={posting || !alias || !confirmed || !draft.content.trim()}>{posting ? tr("Posting…") : tr("Post to The Void")}<Icon name="arrow" size={16} /></button></footer>
      </form>}
    </div>
  </dialog>;
}
