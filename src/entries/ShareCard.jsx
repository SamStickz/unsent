import { useTranslate } from "../lib/LangContext";
// ShareCard.jsx
import { useEffect, useId, useRef, useState } from "react";
import html2canvas from "html2canvas";

export default function ShareCard({ entry, onClose }) {
  const tr = useTranslate();
  const [showContent, setShowContent] = useState(false);
  const [generating, setGenerating] = useState(false);
  const cardRef = useRef(null);
  const dialog = useRef(null);
  const labelId = useId();
  const [error, setError] = useState("");
  useEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => { element.close(); document.body.style.overflow = overflow; };
  }, []);
  useEffect(() => {
    const back = event => { event.preventDefault(); onClose(); };
    window.addEventListener("unsent:back", back);
    return () => window.removeEventListener("unsent:back", back);
  }, [onClose]);

  const formatDateLong = (ts) =>
    new Date(ts).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  const formatDateShort = (ts) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const generateImage = async () => {
    if (!cardRef.current) return null;
    setGenerating(true); setError("");
    try {
      return await html2canvas(cardRef.current, {
        backgroundColor: "#111214",
        scale: 3,
        useCORS: true,
        logging: false,
      });
    } catch {
      setError("Couldn’t prepare the card image. Please try again.");
      return null;
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    const canvas = await generateImage();
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `unsent-${formatDateShort(entry.created_at).replace(/,? /g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleShare = async () => {
    const canvas = await generateImage();
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) { setError("Couldn’t prepare the card image. Please try again."); return; }
      const file = new File([blob], "unsent.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "unsent" });
        } catch (error) { if (error.name !== "AbortError") setError("Sharing didn’t complete. You can download the image instead."); }
      } else {
        const link = document.createElement("a");
        link.download = "unsent.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      }
    }, "image/png");
  };

  return (
    <>
      <style>{`

        .share-overlay { position: fixed; inset: 0; background: rgba(10,11,12,0.94); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 1.5rem; animation: fadeIn 0.3s ease both; overflow-y: auto; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .share-modal { width: 100%; max-width: 400px; display: flex; flex-direction: column; align-items: center; gap: 1.2rem; animation: fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; padding: 1rem 0; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .share-modal-label { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); }
        .share-card { width: 100%; background: var(--bg); border: 1px solid var(--border); padding: 2.2rem 2rem 2rem; position: relative; font-family: var(--font); min-height: 280px; display: flex; flex-direction: column; justify-content: space-between; }
        .share-card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.6rem; }
        .share-card-brand { font-family: var(--font); font-weight: 400; font-size: 0.875rem; color: var(--muted); letter-spacing: 0.04em; }
        .share-card-penned { text-align: right; }
        .share-card-penned-label { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); display: block; margin-bottom: 0.2rem; }
        .share-card-penned-date { font-family: var(--font); font-style: italic; font-weight: 400; font-size: 0.875rem; color: var(--muted); letter-spacing: 0.04em; }
        .share-card-body { flex: 1; margin-bottom: 1.8rem; }
        .share-card-content { font-family: var(--font); font-weight: 400; font-size: 0.95rem; color: var(--muted); line-height: 1.9; letter-spacing: 0.02em; white-space: pre-wrap; display: -webkit-box; -webkit-line-clamp: 7; -webkit-box-orient: vertical; overflow: hidden; }
        .share-card-private { font-family: var(--font); font-style: italic; font-weight: 400; font-size: 0.9rem; color: var(--muted); letter-spacing: 0.04em; line-height: 1.8; }
        .share-card-bottom { display: flex; justify-content: space-between; align-items: flex-end; }
        .share-card-meta { display: flex; flex-direction: column; gap: 0.3rem; }
        .share-card-recipient { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); }
        .share-card-mood { font-family: var(--font); font-style: italic; font-weight: 400; font-size: 0.875rem; color: var(--muted); letter-spacing: 0.04em; }
        .share-card-url { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; color: var(--muted); text-transform: lowercase; }
        .share-toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; border: 1px solid var(--border); padding: 0.7rem 1rem; }
        .share-toggle-label { font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); }
        .share-toggle-switch { position: relative; width: 32px; height: 18px; cursor: pointer; flex-shrink: 0; }
        .share-toggle-switch input { opacity: 0; width: 0; height: 0; }
        .share-toggle-track { position: absolute; inset: 0; background: var(--bg); border: 1px solid var(--border); border-radius: 18px; transition: all 0.3s ease; }
        .share-toggle-switch input:checked + .share-toggle-track { background: var(--accent-soft); border-color: var(--muted); }
        .share-toggle-thumb { position: absolute; top: 3px; left: 3px; width: 10px; height: 10px; background: var(--border); border-radius: 50%; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .share-toggle-switch input:checked ~ .share-toggle-thumb { transform: translateX(14px); background: var(--ink); }
        .share-actions { display: flex; gap: 0.8rem; width: 100%; }
        .share-btn { flex: 1; padding: 0.8rem; background: transparent; border: 1px solid var(--border); color: var(--muted); font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; cursor: pointer; transition: all 0.3s ease; }
        .share-btn:hover { border-color: var(--muted); color: var(--ink); }
        .share-btn:disabled { opacity: 0.2; cursor: default; pointer-events: none; }
        .share-close { background: none; border: none; cursor: pointer; font-family: var(--font); font-size: 0.875rem; font-weight: 400; letter-spacing: 0.04em; text-transform: lowercase; color: var(--muted); padding: 0; transition: color 0.3s ease; }
        .share-close:hover { color: var(--muted); }
      `}</style>
      <dialog ref={dialog} className="share-overlay" aria-labelledby={labelId} onCancel={event => { event.preventDefault(); onClose(); }}>
        <div className="share-modal">
          <h2 className="share-modal-label" id={labelId}>{tr("Your export card")}</h2>
          <div ref={cardRef} className="share-card" role="group" aria-label={tr("Card preview")}>
            <div className="share-card-top">
              <span className="share-card-brand">unsent</span>
              <div className="share-card-penned">
                <span className="share-card-penned-label">{tr("penned")}</span>
                <span className="share-card-penned-date">
                  {formatDateLong(entry.created_at)}
                </span>
              </div>
            </div>
            <div className="share-card-body">
              {showContent ? (
                <p className="share-card-content">{entry.content}</p>
              ) : (
                <p className="share-card-private">{tr("some words are not mine to share.")}<br />{tr("but I wrote them, and that was enough.")}</p>
              )}
            </div>
            <div className="share-card-bottom">
              <div className="share-card-meta">
                {entry.recipient && (
                  <span className="share-card-recipient">{tr("for ")}{entry.recipient}
                  </span>
                )}
                {entry.mood && (
                  <span className="share-card-mood">{entry.mood}</span>
                )}
              </div>
              <span className="share-card-url">unsent-lemon.vercel.app</span>
            </div>
          </div>
          <div className="share-toggle">
            <span className="share-toggle-label">
              {showContent ? tr("showing your words") : tr("words hidden")}
            </span>
            <label className="share-toggle-switch">
              <input
                type="checkbox"
                aria-label={tr("Include letter text in the exported card")}
                checked={showContent}
                onChange={(e) => setShowContent(e.target.checked)}
              />
              <div className="share-toggle-track" />
              <div className="share-toggle-thumb" />
            </label>
          </div>
          <div className="share-actions">
            <button
              className="share-btn"
              onClick={handleDownload}
              disabled={generating}
            >
              {generating ? "creating…" : tr("download")}
            </button>
            <button
              className="share-btn"
              onClick={handleShare}
              disabled={generating}
            >
              {generating ? "creating…" : tr("share")}
            </button>
          </div>
          {error && <p className="inline-error" role="alert">{tr(error)}</p>}
          <button type="button" className="share-close" onClick={onClose} autoFocus>{tr("close")}</button>
        </div>
      </dialog>
    </>
  );
}
