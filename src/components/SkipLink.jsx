import { useTranslate } from "../lib/LangContext";
export default function SkipLink({ target }) {
  const tr = useTranslate();
  return <a className="skip-link" href={`#${target}`}>{tr("Skip to content")}</a>;
}
