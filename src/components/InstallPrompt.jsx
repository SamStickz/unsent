// InstallPrompt.jsx
import { useEffect, useState } from "react";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isMobile = /iphone|ipad|ipod|android/i.test(navigator.userAgent);
    if (!isMobile) return;
    if (localStorage.getItem("unsent_install_dismissed")) return;
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    const ios = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase());
    const isSafari =
      /safari/.test(navigator.userAgent.toLowerCase()) &&
      !/chrome/.test(navigator.userAgent.toLowerCase());
    if (ios && isSafari) {
      setIsIOS(true);
      setTimeout(() => setVisible(true), 3000);
      return;
    }
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setTimeout(() => setVisible(true), 3000);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") setVisible(false);
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    setDismissed(true);
    localStorage.setItem("unsent_install_dismissed", "true");
  };

  if (!visible || dismissed) return null;

  return (
    <>
      <style>{`

        .install-prompt { position: fixed; bottom: 0; left: 0; right: 0; background: var(--bg); border-top: 1px solid var(--border); padding: 1.2rem 1.6rem 2rem; z-index: 1000; display: flex; align-items: center; justify-content: space-between; gap: 1rem; animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .install-prompt-left { display: flex; flex-direction: column; gap: 0.3rem; flex: 1; }
        .install-prompt-title { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); }
        .install-prompt-sub { font-family: var(--font); font-style: italic; font-weight: 400; font-size: 0.88rem; color: var(--muted); letter-spacing: 0.04em; line-height: 1.5; }
        .install-ios-steps { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; color: var(--muted); line-height: 1.8; margin-top: 0.2rem; }
        .install-ios-steps strong { color: var(--ink); font-weight: 400; }
        .install-prompt-actions { display: flex; align-items: center; gap: 1rem; flex-shrink: 0; }
        .install-btn { background: transparent; border: 1px solid var(--border); color: var(--muted); font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; padding: 0.55rem 1.2rem; cursor: pointer; transition: all 0.3s ease; white-space: nowrap; }
        .install-btn:hover { border-color: var(--muted); color: var(--ink); }
        .install-dismiss { background: none; border: none; cursor: pointer; font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); padding: 0; transition: color 0.3s ease; white-space: nowrap; }
        .install-dismiss:hover { color: var(--muted); }
      `}</style>
      <div className="install-prompt">
        <div className="install-prompt-left">
          <span className="install-prompt-title">
            add unsent to your home screen
          </span>
          {isIOS ? (
            <span className="install-ios-steps">
              tap <strong>share</strong> → <strong>add to home screen</strong>
            </span>
          ) : (
            <span className="install-prompt-sub">for the full experience</span>
          )}
        </div>
        <div className="install-prompt-actions">
          {!isIOS && (
            <button className="install-btn" onClick={handleInstall}>
              install
            </button>
          )}
          <button className="install-dismiss" onClick={handleDismiss}>
            not now
          </button>
        </div>
      </div>
    </>
  );
}
