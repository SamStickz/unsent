import { useTranslate } from "../lib/LangContext";
import { aliasMetadata } from "../lib/aliasPolicy";
import VoidNamePicker from "../components/VoidNamePicker";
import Brand from "../components/Brand";
// Signup.jsx
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Link } from "react-router-dom";

export default function Signup() {
  const tr = useTranslate();
  const [pending, setPending] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [focused, setFocused] = useState(null);
  const [choosingAlias, setChoosingAlias] = useState(false);
  const [chosenAlias, setChosenAlias] = useState("");
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const createAccount = async alias => {
    if (pending) return;
    setPending(true); setError(null);
    try {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: aliasMetadata(alias) } });
      if (error) throw error;
      if (data.session) {
        const { error: signoutError } = await supabase.auth.signOut({ scope: "local" });
        if (signoutError) throw signoutError;
      }
      setChosenAlias(alias);
      setNeedsConfirmation(!data.session);
      setPassword("");
      setConfirmationSent(true);
    } catch (error) { setError(error.message || "Couldn’t create your account. Please try again."); }
    finally { setPending(false); }
  };

  if (confirmationSent) return <div className="signup-root"><section className="signup-card"><Brand /><h1 className="section-title">You’re {chosenAlias}.</h1><p className="sent-msg" role="status">{needsConfirmation ? tr("Confirm your email using the link in your inbox, then sign in to enter Unsent.") : tr("Your account and alias are ready. Sign in to enter Unsent.")}</p><Link className="primary-button" to="/login">{tr("Continue to sign in")}</Link></section></div>;
  if (choosingAlias) return <VoidNamePicker onDone={createAccount} onBack={() => { setChoosingAlias(false); setError(null); }} pending={pending} error={tr(error)} />;

  return (
    <>
      <div className="signup-root">
        <form className="signup-card" onSubmit={event => { event.preventDefault(); setError(null); setChoosingAlias(true); }} aria-busy={pending}>
          <div className="brand">
            <div className="brand-name"><Brand /></div>
            <div className="divider" />
            <div className="brand-tagline">for the words that stay</div>
          </div>
          <h1 className="section-title">{tr("Make room for your words.")}</h1>
          {error && <p className="error-msg" role="alert">{tr(error)}</p>}
          <div
            className={`field-group ${focused === "email" ? "is-focused" : ""}`}
          >
            <label className="field-label" htmlFor="signup-email">{tr("Email address")}</label>
            <div className="field-input-wrap">
              <input
                id="signup-email" required autoComplete="email" autoCapitalize="none" spellCheck={false} type="email"
                placeholder="you@somewhere.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
                className="field-input"
              />
            </div>
            <div className="field-line" />
          </div>
          <div
            className={`field-group ${focused === "password" ? "is-focused" : ""}`}
          >
            <label className="field-label" htmlFor="signup-password">{tr("Password")}</label>
            <div className="field-input-wrap">
              <input
                id="signup-password" aria-describedby="signup-password-hint" required minLength={6} autoComplete="new-password" type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                className="field-input"
              />
              <button
                className="eye-btn" aria-label={showPassword ? tr("Hide password") : tr("Show password")}
                onClick={() => setShowPassword(!showPassword)}
                type="button"
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            <div className="field-line" />
          </div>
          <p id="signup-password-hint" className="field-hint">{tr("Use at least 6 characters.")}</p>
          <button className="signup-btn" type="submit" disabled={pending}>{tr("Choose my alias")}</button>
          <div className="footer-links">
            <Link to="/login">{tr("Already have an account? Sign in")}</Link>
          </div>
          <p className="promise">{tr("Your letters stay private.")}<br />{tr("Share in The Void only when you choose.")}</p>
        </form>
      </div>
    </>
  );
}
