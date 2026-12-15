import { useTranslate } from "../lib/LangContext";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePostPreferences, setPostPreference } from "../lib/postPreferences";
import { useSafety } from "../lib/SafetyContext";
import { REPORT_REASONS } from "../lib/safetyStore";
import { mockFeed } from "../lib/mockFeed";
import { postPath } from "../lib/conversationNavigation";
import AliasAvatar from "../components/AliasAvatar";
import Icon from "../components/Icon";

export default function SafetySettings() {
  const tr = useTranslate();
  const preferences = usePostPreferences();
  const { openSafety, notify } = useSafety();
  const [params, setParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const view = ["blocked", "muted", "reports", "hidden"].includes(params.get("view")) ? params.get("view") : "blocked";
  useEffect(() => {
    let active = true;
    mockFeed.load().then(data => { if (active) { setPosts(data.posts); setLoadError(false); } }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [attempt]);
  const aliases = view === "muted" ? [...preferences.muted] : [...preferences.blocked];
  const reports = [...preferences.reports.values()].reverse();
  const counts = { blocked: preferences.blocked.size, muted: preferences.muted.size, reports: reports.length, hidden: preferences.hidden.size };
  return <div className="mobile-page safety-page"><Link className="quiet-link" to="/app/profile">{tr("← Profile")}</Link><header><span className="eyebrow">{tr("YOUR SPACE")}</span><h1>{tr("Safety & feed controls")}</h1><p>{tr("Choose the voices and conversations you want to see.")}</p></header><p className="safety-demo-banner"><Icon name="lock" size={16} /><span>{tr("Demo controls reset on refresh. No reports are sent and no real accounts are blocked.")}</span></p>
    <div className="safety-views" role="group" aria-label={tr("Safety controls view")}>{[["blocked", "Blocked"], ["muted", "Muted"], ["reports", "Reports"], ["hidden", "Hidden posts"]].map(([id, label]) => <button key={id} aria-pressed={view === id} onClick={() => setParams({ view: id }, { replace: true })}>{tr(label)}<span>{counts[id]}</span></button>)}</div>
    {(view === "blocked" || view === "muted") && (aliases.length ? <section className="safety-list" aria-label={view === "blocked" ? tr("Blocked aliases") : tr("Muted aliases")}>{aliases.map(alias => <div className="safety-account-row" key={alias}><AliasAvatar alias={alias} /><div><strong>{alias}</strong>{view === "blocked" && preferences.muted.has(alias) && <small>{tr("Also muted")}</small>}{view === "muted" && preferences.blocked.has(alias) && <small>{tr("Also blocked")}</small>}</div><button className="quiet-link" onClick={() => openSafety(view === "blocked" ? "unblock" : "unmute", { id: alias, void_name: alias })}>{view === "blocked" ? tr("Unblock") : tr("Unmute")}</button></div>)}</section> : <div className="safety-empty"><Icon name="moon" size={28} /><h2>{view === "blocked" ? tr("No blocked aliases.") : tr("No muted aliases.")}</h2><p>{tr("Use the options on a post or reply to ")}{view === "blocked" ? tr("block") : tr("mute")}{tr(" an alias.")}</p></div>)}
    {view === "reports" && (reports.length ? <section className="safety-list" aria-label={tr("Demo report history")}>{reports.map(report => <article className="safety-report-row" key={report.key}><div><span className="safety-report-badge">{tr("Demo only · Not sent")}</span><h2>{tr(REPORT_REASONS.find(([id]) => id === report.reason)?.[1])}</h2><p>{report.kind === "post" ? tr("Post") : tr("Reply")}{tr(" by ")}{report.alias}</p><time dateTime={report.createdAt}>{new Date(report.createdAt).toLocaleString()}</time></div>{report.details && <p className="safety-report-details">{report.details}</p>}</article>)}</section> : <div className="safety-empty"><Icon name="message" size={28} /><h2>{tr("No demo reports.")}</h2><p>{tr("Reports you record during this session will appear here. They aren’t sent or monitored.")}</p></div>)}
    {view === "hidden" && <>{loadError && <p className="inline-error" role="alert">{tr("Post previews couldn’t load. You can still restore hidden posts. ")}<button className="quiet-link" onClick={() => setAttempt(value => value + 1)}>{tr("Try again")}</button></p>}{preferences.hidden.size ? <section className="safety-list" aria-label={tr("Hidden posts")}>{[...preferences.hidden].map(id => { const post = posts.find(post => post.id === id); const restricted = post && !post.is_own && (preferences.blocked.has(post.void_name) || preferences.muted.has(post.void_name)); return <div className="safety-hidden-row" key={id}><div><strong>{post?.void_name || tr("Hidden post")}</strong><p>{restricted ? tr("Preview hidden because this alias is muted or blocked.") : post ? `${post.content.slice(0, 110)}${post.content.length > 110 ? "…" : ""}` : tr("Post preview unavailable")}</p>{post && <Link to={postPath(id)} state={{ from: `/app/safety?view=hidden` }}>{tr("Open conversation")}</Link>}</div><button className="quiet-link" onClick={() => { setPostPreference("hidden", id, false); notify("Post restored. Muted or blocked aliases stay hidden until you restore them too."); }}>{tr("Restore")}</button></div>; })}</section> : <div className="safety-empty"><Icon name="spark" size={28} /><h2>{tr("No hidden posts.")}</h2><p>{tr("Posts you hide can be restored here.")}</p></div>}</>}
  </div>;
}
