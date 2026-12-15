import { useTranslate } from "../lib/LangContext";
export default function Brand({ tagline = false }) {
  const tr = useTranslate();
  return <span className="unsent-logo"><svg className="unsent-symbol" width="36" height="40" viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M7 12 23 5l11 9v22L7 40Z" fill="currentColor" opacity=".09"/><path d="m7 16 15-10 12 9v20a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V16Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M12 20V10h16v10M7 17l14 10 13-11M7 36l10-12m17 12-9-11" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M17 14h7m-7 4h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="m31 5 3-3m2 6h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg><span className="unsent-logo-type"><strong>un<em>sent</em><i>.</i></strong>{tagline && <small>{tr("a little less to carry.")}</small>}</span></span>;
}
