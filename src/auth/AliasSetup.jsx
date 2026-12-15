import { useTranslate } from "../lib/LangContext";
import { aliasMetadata } from "../lib/aliasPolicy";
import { setMockIdentity } from "../lib/mockFeed";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { loadAccountAlias } from "../lib/accountAlias";
import VoidNamePicker from "../components/VoidNamePicker";

export default function AliasSetup() {
  const tr = useTranslate();
  const [user, setUser] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const destination = typeof from === "string" && /^\/app(?:\/|\?|$)/.test(from) ? from : "/app/home";
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) throw error || new Error("Please sign in again.");
        const alias = await loadAccountAlias(user);
        if (!active) return;
        if (alias) navigate(destination, { replace: true });
        else setUser(user);
      } catch { if (active) setError("Couldn’t load your account. Try again."); }
    })();
    return () => { active = false; };
  }, [navigate, destination, attempt]);
  const save = async alias => {
    if (pending || !user) return;
    setPending(true); setError("");
    try {
      const { data: { user: latestUser }, error: sessionError } = await supabase.auth.getUser();
      if (sessionError || !latestUser) throw sessionError || new Error("Please sign in again.");
      const existingAlias = await loadAccountAlias(latestUser);
      if (existingAlias) { navigate(destination, { replace: true }); return; }
      const { data, error } = await supabase.auth.updateUser({ data: aliasMetadata(alias) });
      if (error) throw error;
      setMockIdentity(data.user.id, alias);
      navigate(destination, { replace: true });
    } catch { setError("That alias couldn’t be saved. Try another name or try again."); }
    finally { setPending(false); }
  };
  if (!user) return <div className="alias-guard-error">{error ? <><p role="alert">{tr(error)}</p><button className="primary-button" onClick={() => { setError(""); setAttempt(value => value + 1); }}>{tr("Try again")}</button></> : <p role="status">{tr("Getting your names ready…")}</p>}</div>;
  return <VoidNamePicker onDone={save} pending={pending} error={tr(error)} />;
}
