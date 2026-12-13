import Brand from "../components/Brand";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Login() {
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [focused, setFocused] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async event => {
    event.preventDefault();
    if (pending) return;
    setPending(true); setError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      const from = location.state?.from;
      const destination = typeof from === "string" && /^\/app(?:\/|\?|$)/.test(from) ? from : "/app/home";
      navigate(destination, { replace: true });
    } catch (error) { setError(error.message || "Couldn’t sign in. Please try again."); }
    finally { setPending(false); }
  };

  return (
    <>
      <div className="login-root">
        <form className="login-card" onSubmit={handleLogin} aria-busy={pending}>
          <div className="brand">
            <div className="brand-name"><Brand /></div>
            <div className="divider" />
            <h1 className="auth-title">Welcome back.</h1><p className="brand-tagline">Your little corner is right where you left it.</p>
          </div>
          {error && <p className="error-msg" role="alert">{error}</p>}
          <div
            className={`field-group ${focused === "email" ? "is-focused" : ""}`}
          >
            <label className="field-label" htmlFor="login-email">Email address</label>
            <div className="field-input-wrap">
              <input
                id="login-email" required autoCapitalize="none" spellCheck={false} autoComplete="email" type="email"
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
            <label className="field-label" htmlFor="login-password">Password</label>
            <div className="field-input-wrap">
              <input
                id="login-password" required autoComplete="current-password" type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                className="field-input"
              />
              <button
                className="eye-btn" aria-label={showPassword ? "Hide password" : "Show password"}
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
          <button className="login-btn" type="submit" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </button>
          <div className="footer-links">
            <Link to="/forgot">Forgot password?</Link>
            <span className="footer-sep">·</span>
            <Link to="/signup">Create account</Link>
          </div>
        </form>
      </div>
    </>
  );
}
