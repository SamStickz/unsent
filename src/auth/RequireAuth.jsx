import { supabase } from "../lib/supabase";
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function RequireAuth({ children }) {
  const [auth, setAuth] = useState({ loading: true, user: null });
  const location = useLocation();
  useEffect(() => {
    let active = true;
    let revision = 0;
    const initialRevision = revision;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      revision++;
      if (active) setAuth({ loading: false, user: session?.user || null });
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (active && revision === initialRevision) setAuth({ loading: false, user: error ? null : data.session?.user || null });
    }).catch(() => {
      if (active && revision === initialRevision) setAuth({ loading: false, user: null });
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  if (auth.loading)
    return (
      <>
        <style>{`


        .auth-loading {
          min-height: 100vh;
          background-color: var(--bg);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .auth-loading-text {
          font-family: var(--font);
          font-style: italic;
          font-weight: 400;
          font-size: 1.1rem;
          color: var(--muted);
          letter-spacing: 0.04em;
          animation: breathe 2.4s ease-in-out infinite;
        }

        @keyframes breathe {
          0%, 100% { opacity: 0.3; }
          50%       { opacity: 0.8; }
        }
      `}</style>
        <div className="auth-loading">
          <span className="auth-loading-text">a moment…</span>
        </div>
      </>
    );

  if (!auth.user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}
