import { useTranslate } from "../lib/LangContext";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SafetyContext } from "../lib/SafetyContext";
import { recordDemoReport, setPostPreference } from "../lib/postPreferences";
import { REPORT_REASONS } from "../lib/safetyStore";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";
import "../styles/safety.css";

export function SafetyDialog({ request, close }) {
  const tr = useTranslate();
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
    mute: { title: tr("Mute {alias}?", { alias: target.void_name }), body: "Their posts and replies will be hidden from your view. You can unmute them in Profile.", button: "Mute alias", success: tr("{alias} is muted.", { alias: target.void_name }) },
    block: { title: tr("Block {alias}?", { alias: target.void_name }), body: "Hide this alias’s posts and replies from your view. You can unblock them in Profile.", button: "Block alias", success: tr("{alias} is blocked in this demo.", { alias: target.void_name }) },
    unmute: { title: tr("Unmute {alias}?", { alias: target.void_name }), body: "Their content can appear again. If they’re also blocked, you’ll need to unblock them too.", button: "Unmute alias", success: tr("{alias} is unmuted.", { alias: target.void_name }) },
    unblock: { title: tr("Unblock {alias}?", { alias: target.void_name }), body: "Their content can appear again. If they’re also muted, you’ll need to unmute them too.", button: "Unblock alias", success: tr("{alias} is unblocked.", { alias: target.void_name }) },
    report: { title: tr(kind === "post" ? "Report this post" : "Report this reply"), body: "Choose what concerns you. This report will only be recorded in the demo.", button: "Record demo report", success: "Your report is recorded in this demo." },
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
    <header><div><span className="eyebrow">{tr("YOUR SPACE, YOUR CHOICE")}</span><h2 id={titleId} ref={heading} tabIndex={-1}>{tr(done ? words.success : words.title)}</h2></div><button className="icon-button" type="button" onClick={close} aria-label={tr("Close safety dialog")} autoFocus><Icon name="close" /></button></header>
    <div className="safety-alias"><AliasAvatar alias={target.void_name} /><strong>{target.void_name}</strong></div>
    {done ? <div className="safety-done"><p role="status">{action === "report" ? tr("Nothing was sent to a moderation team. Reports are not monitored in this demo.") : tr("This changes your view in this demo session. No real account has been restricted.")}</p>{action === "report" && <p className="safety-report-reason">{tr("Reason: ")}{tr(REPORT_REASONS.find(([id]) => id === reason)?.[1])}</p>}<div className="safety-dialog-actions"><Link to={`/app/safety?view=${action === "report" ? "reports" : action.includes("mute") ? "muted" : "blocked"}`} onClick={close}>{tr("Manage controls")}</Link><button className="primary-button" onClick={close}>{tr("Done")}</button></div></div> : <form onSubmit={confirm}>
      <p className="safety-description">{tr(words.body)}</p>
      {action === "report" && <><fieldset className="report-reasons"><legend>{tr("What’s the reason?")}</legend>{REPORT_REASONS.map(([id, label]) => <label key={id}><input type="radio" name="report-reason" value={id} checked={reason === id} required onChange={() => setReason(id)} /><span>{tr(label)}</span></label>)}</fieldset><label className="safety-field-label" htmlFor={detailsId}>{tr("Additional context (optional)")}</label><textarea id={detailsId} value={details} maxLength={500} onChange={event => setDetails(event.target.value)} placeholder={tr("Keep private names and contact details out of it.")} /><small>{details.length}/500</small>{kind === "post" && <label className="safety-checkbox"><input type="checkbox" checked={hidePost} onChange={event => setHidePost(event.target.checked)} />{tr("Also hide this post from my view")}</label>}</>}
      <p className="safety-demo">{tr("Demo only · Resets on refresh. No reports are sent and no real accounts are blocked.")}</p>
      {error && <p className="inline-error" role="alert">{tr(error)}</p>}
      <footer className="safety-dialog-actions"><button type="button" className="quiet-link" onClick={close}>{tr("Cancel")}</button><button type="submit" className="primary-button" disabled={action === "report" && !reason}>{tr(words.button)}</button></footer>
    </form>}
  </div></dialog>;
}

export default function SafetyProvider({ children }) {
  const tr = useTranslate();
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
  return <SafetyContext.Provider value={{ openSafety, notify: setNotice }}>{children}{notice && <div className="safety-toast" role="status"><span>{tr(notice)}</span><button className="icon-button" onClick={() => setNotice("")} aria-label={tr("Dismiss notice")}><Icon name="close" size={16} /></button></div>}{request && <SafetyDialog request={request} close={close} />}</SafetyContext.Provider>;
}
