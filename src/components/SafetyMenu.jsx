import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useSafety } from "../lib/SafetyContext";
import { setPostPreference, usePostPreferences } from "../lib/postPreferences";
import { reportKey } from "../lib/safetyStore";

export default function SafetyMenu({ target, kind = "post" }) {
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
  const request = action => { setOpen(false); openSafety(action, target, kind, trigger.current); };
  if (kind === "reply" && target.is_own) return null;
  return <div className="post-options" ref={root}><button type="button" className="icon-button" ref={trigger} aria-label={kind === "post" ? "Post options" : `Options for reply by ${target.void_name}`} aria-expanded={open} onClick={() => setOpen(value => !value)}><Icon name="more" size={17} /></button>{open && <div className="post-options-panel">
    {kind === "post" && <button onClick={() => { setOpen(false); setPostPreference("hidden", target.id, true); notify("Post hidden in this demo. You can restore it in Profile → Safety & feed controls."); }}>Hide this post</button>}
    {!target.is_own && <><button onClick={() => request(preferences.muted.has(target.void_name) ? "unmute" : "mute")}>{preferences.muted.has(target.void_name) ? "Unmute" : "Mute"} {target.void_name}</button><button onClick={() => request(preferences.blocked.has(target.void_name) ? "unblock" : "block")}>{preferences.blocked.has(target.void_name) ? "Unblock" : "Block"} {target.void_name}</button><button disabled={preferences.reported.has(reportKey(kind, target.id))} onClick={() => request("report")}>{preferences.reported.has(reportKey(kind, target.id)) ? "Reported (demo)" : `Report ${kind}`}</button></>}
  </div>}</div>;
}
