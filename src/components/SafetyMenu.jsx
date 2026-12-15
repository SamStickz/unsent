import { useEffect, useId, useRef, useState } from "react";
import Icon from "./Icon";
import { useSafety } from "../lib/SafetyContext";
import { setPostPreference, usePostPreferences } from "../lib/postPreferences";
import { reportKey } from "../lib/safetyStore";

export default function SafetyMenu({ target, kind = "post" }) {
  const panelId = useId();
  const preferences = usePostPreferences();
  const { openSafety, notify } = useSafety();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    const escape = event => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("keydown", escape); };
  }, [open]);
  const show = () => {
    setOpen(true);
    requestAnimationFrame(() => root.current?.querySelector(".post-options-panel button:not(:disabled)")?.focus());
  };
  const move = event => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const items = [...root.current.querySelectorAll(".post-options-panel button:not(:disabled)")];
    const index = items.indexOf(document.activeElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };
  const request = action => { setOpen(false); openSafety(action, target, kind, trigger.current); };
  if (kind === "reply" && target.is_own) return null;
  return <div className="post-options" ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}><button type="button" className="icon-button" ref={trigger} aria-label={kind === "post" ? `Options for post by ${target.void_name}` : `Options for reply by ${target.void_name}`} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => open ? setOpen(false) : show()} onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); show(); } }}><Icon name="more" size={17} /></button>{open && <div className="post-options-panel" id={panelId} role="group" aria-label="Content actions" onKeyDown={move}>
    {kind === "post" && <button onClick={() => { setOpen(false); setPostPreference("hidden", target.id, true); notify("Post hidden in this demo. You can restore it in Profile → Safety & feed controls."); }}>Hide this post</button>}
    {!target.is_own && <><button onClick={() => request(preferences.muted.has(target.void_name) ? "unmute" : "mute")}>{preferences.muted.has(target.void_name) ? "Unmute" : "Mute"} {target.void_name}</button><button onClick={() => request(preferences.blocked.has(target.void_name) ? "unblock" : "block")}>{preferences.blocked.has(target.void_name) ? "Unblock" : "Block"} {target.void_name}</button><button disabled={preferences.reported.has(reportKey(kind, target.id))} onClick={() => request("report")}>{preferences.reported.has(reportKey(kind, target.id)) ? "Reported (demo)" : `Report ${kind}`}</button></>}
  </div>}</div>;
}
