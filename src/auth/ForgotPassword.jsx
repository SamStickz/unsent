import { useTranslate } from "../lib/LangContext";
import Brand from "../components/Brand";
// ForgotPassword.jsx
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const tr = useTranslate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const handleReset = async event => {
    event.preventDefault();
    if (pending) return;
    setPending(true); setError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
      if (error) throw error;
      setSent(true);
    } catch (error) { setError(error.message || "Something went wrong. Please try again."); }
    finally { setPending(false); }
  };

  return (
    <>
      <div className="forgot-root">
        <form className="forgot-card" onSubmit={handleReset} aria-busy={pending}>
          <div className="brand">
            <div className="brand-name"><Brand /></div>
            <div className="divider" />
          </div>
          {!sent ? (
            <>
              <h1 className="forgot-title">{tr("Find your way back.")}</h1>
              <p className="forgot-subtitle">{tr("enter your email and we'll send")}<br />{tr("a link to reset your password")}</p>
              {error && <p className="error-msg" role="alert">{tr(error)}</p>}
              <div className={`field-group ${focused ? "is-focused" : ""}`}>
                <label className="field-label" htmlFor="forgot-email">{tr("Email address")}</label>
                <input
                  id="forgot-email" required autoComplete="email" autoCapitalize="none" spellCheck={false} type="email"
                  placeholder="you@somewhere.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  className="field-input"
                />
                <div className="field-line" />
              </div>
              <button className="forgot-btn" type="submit" disabled={pending}>
                {pending ? tr("Sending…") : tr("Send reset link")}
              </button>
            </>
          ) : (
            <p className="sent-msg" role="status">{tr("a link is on its way.")}<br />{tr("check your inbox and follow it home.")}</p>
          )}
          <button type="button" className="back-link" onClick={() => navigate("/login")}>{tr("Back to sign in")}</button>
        </form>
      </div>
    </>
  );
}
