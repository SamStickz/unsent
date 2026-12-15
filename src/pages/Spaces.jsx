import { useTranslate } from "../lib/LangContext";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import "../styles/spaces.css";

const spaces = [
  { name: "Starting over", description: "For the unfamiliar beginnings, small steps, and everything you’re learning to leave behind.", tone: "sage" },
  { name: "Grief & remembrance", description: "A possible place to remember someone, share a memory, or find words for missing them.", tone: "rose" },
  { name: "Letters to my younger self", description: "For the things you understand now, and the words you wish you had heard then.", tone: "sand" },
];

export default function Spaces() {
  const tr = useTranslate();
  return <div className="spaces-page"><header><span className="eyebrow">{tr("SMALLER COMMUNITIES · COMING LATER")}</span><h1>{tr("A smaller place to belong.")}</h1><p>{tr("Spaces could bring people together around shared experiences, while keeping their Unsent alias.")}</p></header><div className="spaces-placeholder-note" role="note"><Icon name="clock" size={20} /><p>{tr("This is a preview of possible Spaces. Joining, creating a Space, and posting inside one aren’t available yet.")}</p></div><div className="spaces-grid">{spaces.map(space => <article key={tr(space.name)} className={`space-preview space-${space.tone}`}><Icon name="message" size={25} /><span className="space-preview-badge">{tr("Placeholder")}</span><h2>{tr(space.name)}</h2><p>{tr(space.description)}</p><span className="space-coming-later">{tr("Coming later")}</span></article>)}</div><p className="spaces-footnote">{tr("For now, The Void is the place to discover voices across Unsent.")}</p><Link className="quiet-link" to="/app/void">{tr("Return to The Void")}<Icon name="arrow" size={16} /></Link></div>;
}
