import { useTranslate } from "../lib/LangContext";
import { useState } from "react";
import { clearDrafts } from "../lib/drafts";
// LogoutButton.jsx
import { supabase } from "../lib/supabase";

export default function LogoutButton() {
  const tr = useTranslate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const handleLogout = async () => {
    if (pending) return;
    setPending(true); setError("");
    try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    clearDrafts();
    window.location.href = "/login";
    } catch { setError("Couldn’t sign out. Please try again."); setPending(false); }
  };

  return (
    <>
      <style>{`
        .logout-btn {
          background: none; border: none; cursor: pointer;
          font-family: var(--font);
          font-size: 0.875rem; font-weight: 400;
          letter-spacing: 0.04em; text-transform: lowercase;
          color: var(--muted); padding: 0;
          transition: color 0.3s ease; position: relative;
        }
        .logout-btn::after { content: ''; position: absolute; bottom: -2px; left: 0; width: 0%; height: 1px; background: var(--muted); transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .logout-btn:hover { color: var(--ink); }
        .logout-btn:hover::after { width: 100%; }
      `}</style>
      <button className="logout-btn" onClick={handleLogout} disabled={pending}>
        {pending ? tr("Signing out…") : tr("Sign out")}
      </button>
      {error && <p className="inline-error" role="alert">{tr(error)}</p>}
    </>
  );
}
