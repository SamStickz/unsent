import { useTranslate } from "../lib/LangContext";
import Brand from "../components/Brand";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const tr = useTranslate();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const handleUpdate = async event => {
    event.preventDefault();
    if (pending) return;
    setPending(true); setError(null);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setDone(true);
    } catch (error) { setError(error.message || "Something went wrong. Please try again."); }
    finally { setPending(false); }
  };

  return (
    <>
      <div className="reset-root">
        <form className="reset-card" onSubmit={handleUpdate} aria-busy={pending}>
          <div className="brand">
            <div className="brand-name"><Brand /></div>
            <div className="divider" />
          </div>
          {!done ? (
            <>
              <h1 className="reset-title">{tr("Choose a new password.")}</h1>
              {error && <p className="error-msg" role="alert">{tr(error)}</p>}
              <div className={`field-group ${focused ? "is-focused" : ""}`}>
                <label className="field-label" htmlFor="reset-password">{tr("New password")}</label>
                <div className="field-input-wrap">
                  <input
                    id="reset-password" required minLength={6} autoComplete="new-password" type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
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
              <button
                className="reset-btn"
                type="submit"
                disabled={pending || !password.trim()}
              >
                {pending ? tr("Updating…") : tr("Update password")}
              </button>
            </>
          ) : (
            <p className="done-msg" role="status">{tr("password updated.")}<br />
              <button type="button" className="back-link" onClick={() => navigate("/app/home", { replace: true })}>{tr("Continue to Home")}</button>
            </p>
          )}
        </form>
      </div>
    </>
  );
}
