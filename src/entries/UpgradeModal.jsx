import { useTranslate } from "../lib/LangContext";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function UpgradeModal({ onClose, reason }) {
  const tr = useTranslate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) setUser(session.user);
    };
    getUser();
  }, []);

  const handlePaystack = () => {
    window.location.href = "https://paystack.shop/pay/ujunfs2fg5";
  };

  const reasonText =
    {
      limit: "you've reached the 20 entry limit.",
      capsule: "time capsules are a pro feature.",
      export: "exporting is a pro feature.",
    }[reason] || "unlock the full unsent experience.";

  return (
    <>
      <style>{`

        .upgrade-overlay { position: fixed; inset: 0; background: rgba(10,11,12,0.95); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 2rem; animation: fadeIn 0.3s ease both; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .upgrade-modal { width: 100%; max-width: 360px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1.4rem; animation: fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .upgrade-reason { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); }
        .upgrade-title { font-family: var(--font); font-weight: 400; font-size: 1.9rem; color: var(--ink); letter-spacing: 0.04em; line-height: 1.2; }
        .upgrade-divider { width: 24px; height: 1px; background: linear-gradient(90deg, transparent, var(--muted), transparent); }
        .upgrade-perks { display: flex; flex-direction: column; gap: 0.6rem; width: 100%; }
        .upgrade-perk { font-family: var(--font); font-style: italic; font-weight: 400; font-size: 0.98rem; color: var(--muted); letter-spacing: 0.04em; display: flex; align-items: center; gap: 0.6rem; justify-content: center; }
        .upgrade-perk-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--muted); flex-shrink: 0; }
        .upgrade-price { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); }
        .upgrade-price strong { color: var(--ink); font-weight: 400; }
        .upgrade-btn { width: 100%; background: transparent; border: 1px solid var(--border); color: var(--muted); font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; padding: 1rem; cursor: pointer; transition: all 0.4s ease; }
        .upgrade-btn:hover { border-color: var(--muted); color: var(--ink); }
        .upgrade-btn:disabled { opacity: 0.2; cursor: default; pointer-events: none; }
        .upgrade-close { background: none; border: none; cursor: pointer; font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); padding: 0; transition: color 0.3s ease; }
        .upgrade-close:hover { color: var(--muted); }
      `}</style>

      <div
        className="upgrade-overlay"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="upgrade-modal">
          <span className="upgrade-reason">{reasonText}</span>
          <h2 className="upgrade-title">unsent pro</h2>
          <div className="upgrade-divider" />
          <div className="upgrade-perks">
            {[
              "unlimited entries",
              "time capsules",
              "mood timeline",
              "anniversaries",
              "export to pdf",
            ].map((perk) => (
              <div key={perk} className="upgrade-perk">
                <div className="upgrade-perk-dot" />
                {perk}
              </div>
            ))}
          </div>
          <p className="upgrade-price">
            <strong>NGN 5,000</strong> / year
          </p>
          <button
            className="upgrade-btn"
            onClick={handlePaystack}
            disabled={!user}
          >
            continue to payment
          </button>
          <button className="upgrade-close" onClick={onClose}>{tr("not now")}</button>
        </div>
      </div>
    </>
  );
}
