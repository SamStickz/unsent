import { useTranslate } from "../lib/LangContext";
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { loadAccountAlias } from "../lib/accountAlias";
import { setMockIdentity } from "../lib/mockFeed";

export default function RequireAlias({ user, children }) {
  const tr = useTranslate();
  const [identity, setIdentity] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const location = useLocation();
  useEffect(() => {
    let active = true;
    loadAccountAlias(user).then(alias => {
      if (active) { setMockIdentity(user.id, alias); setIdentity({ userId: user.id, alias }); }
    }).catch(() => { if (active) setIdentity({ userId: user.id, error: true }); });
    return () => { active = false; };
  }, [user, attempt]);
  if (!identity || identity.userId !== user.id) return <div className="auth-loading" role="status">{tr("Getting your space ready…")}</div>;
  if (identity.error) return <div className="alias-guard-error"><h1>{tr("We couldn’t load your alias.")}</h1><p>{tr("Your space is still here. Try again to continue.")}</p><button className="primary-button" onClick={() => { setIdentity(null); setAttempt(value => value + 1); }}>{tr("Try again")}</button></div>;
  if (!identity.alias) return <Navigate to="/choose-alias" replace state={{ from: location.pathname + location.search }} />;
  return children;
}
