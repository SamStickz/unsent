import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SafetyContext } from "../lib/SafetyContext";
import { recordDemoReport, setPostPreference } from "../lib/postPreferences";
import { REPORT_REASONS } from "../lib/safetyStore";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";
import "../styles/safety.css";

export function SafetyDialog({ request, close }) {
  const { action, target, kind } = request;
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [hidePost, setHidePost] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef(null);
  const heading = useRef(null);
  const titleId = useId();
  const detailsId = useId();
  useEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    const onBack = event => { event.preventDefault(); close(); };
    window.addEventListener("unsent:back", onBack);
    return () => { element.close(); document.body.style.overflow = overflow; window.removeEventListener("unsent:back", onBack); };
  }, [close]);
  useEffect(() => {
    if (done) { dialog.current?.scrollTo({ top: 0, behavior: "instant" }); heading.current?.focus({ preventScroll: true }); }
  }, [done]);
  const words = {
    mute: { title: `Mute ${target.void_name}?`, body: "Their posts and replies will be hidden from your view. You can unmute them in Profile.", button: "Mute alias", success: `${target.void_name} is muted.` },
    block: { title: `Block ${target.void_name}?`, body: "Hide this alias’s posts and replies from your view. You can unblock them in Profile.", button: "Block alias", success: `${target.void_name} is blocked in this demo.` },
    unmute: { title: `Unmute ${target.void_name}?`, body: "Their content can appear again. If they’re also blocked, you’ll need to unblock them too.", button: "Unmute alias", success: `${target.void_name} is unmuted.` },
    unblock: { title: `Unblock ${target.void_name}?`, body: "Their content can appear again. If they’re also muted, you’ll need to unmute them too.", button: "Unblock alias", success: `${target.void_name} is unblocked.` },
    report: { title: `Report this ${kind}`, body: "Choose what concerns you. This report will only be recorded in the demo.", button: "Record demo report", success: "Your report is recorded in this demo." },
  }[action];
  const confirm = event => {
    event.preventDefault();
    if (done) return;
    try {
      if (action === "report") recordDemoReport({ kind, target, reason, details, hidePost });
      else setPostPreference(action.includes("mute") ? "muted" : "blocked", target.void_name, action === "mute" || action === "block");
      setDone(true);
    } catch { setError("That action couldn’t be completed. Check your selection and try again."); }
  };
  return <dialog ref={dialog} className="safety-dialog" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); close(); }}><div className="safety-dialog-inner">
    <header><div><span className="eyebrow">YOUR SPACE, YOUR CHOICE</span><h2 id={titleId} ref={heading} tabIndex={-1}>{done ? words.success : words.title}</h2></div><button className="icon-button" type="button" onClick={close} aria-label="Close safety dialog" autoFocus><Icon name="close" /></button></header>
    <div className="safety-alias"><AliasAvatar alias={target.void_name} /><strong>{target.void_name}</strong></div>
    {done ? <div className="safety-done"><p role="status">{action === "report" ? "Nothing was sent to a moderation team. Reports are not monitored in this demo." : "This changes your view in this demo session. No real account has been restricted."}</p>{action === "report" && <p className="safety-report-reason">Reason: {REPORT_REASONS.find(([id]) => id === reason)?.[1]}</p>}<div className="safety-dialog-actions"><Link to={`/app/safety?view=${action === "report" ? "reports" : action.includes("mute") ? "muted" : "blocked"}`} onClick={close}>Manage controls</Link><button className="primary-button" onClick={close}>Done</button></div></div> : <form onSubmit={confirm}>
      <p className="safety-description">{words.body}</p>
      {action === "report" && <><fieldset className="report-reasons"><legend>What’s the reason?</legend>{REPORT_REASONS.map(([id, label]) => <label key={id}><input type="radio" name="report-reason" value={id} checked={reason === id} required onChange={() => setReason(id)} /><span>{label}</span></label>)}</fieldset><label className="safety-field-label" htmlFor={detailsId}>Additional context (optional)</label><textarea id={detailsId} value={details} maxLength={500} onChange={event => setDetails(event.target.value)} placeholder="Keep private names and contact details out of it." /><small>{details.length}/500</small>{kind === "post" && <label className="safety-checkbox"><input type="checkbox" checked={hidePost} onChange={event => setHidePost(event.target.checked)} />Also hide this post from my view</label>}</>}
      <p className="safety-demo">Demo only · Resets on refresh. No reports are sent and no real accounts are blocked.</p>
      {error && <p className="inline-error" role="alert">{error}</p>}
      <footer className="safety-dialog-actions"><button type="button" className="quiet-link" onClick={close}>Cancel</button><button type="submit" className="primary-button" disabled={action === "report" && !reason}>{words.button}</button></footer>
    </form>}
  </div></dialog>;
}

export default function SafetyProvider({ children }) {
  const [request, setRequest] = useState(null);
  const [notice, setNotice] = useState("");
  const returnFocus = useRef(null);
  const close = useCallback(() => {
    setRequest(null);
    requestAnimationFrame(() => {
      if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
      document.getElementById("app-main")?.focus({ preventScroll: true });
    });
  }, []);
  useEffect(() => {
    if (!request) return;
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [request, close]);
  const openSafety = (action, target, kind = "post", trigger) => {
    if (target.is_own || !["report", "mute", "block", "unmute", "unblock"].includes(action)) return;
    returnFocus.current = trigger || document.activeElement;
    setNotice("");
    setRequest({ action, kind, target: { id: target.id, void_name: target.void_name, is_own: target.is_own } });
  };
  return <SafetyContext.Provider value={{ openSafety, notify: setNotice }}>{children}{notice && <div className="safety-toast" role="status"><span>{notice}</span><button className="icon-button" onClick={() => setNotice("")} aria-label="Dismiss notice"><Icon name="close" size={16} /></button></div>}{request && <SafetyDialog request={request} close={close} />}</SafetyContext.Provider>;
}
