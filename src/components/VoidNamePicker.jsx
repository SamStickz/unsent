import { useState } from "react";
import Brand from "./Brand";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";
import { generateNames } from "../lib/aliasNames";
import "../styles/alias-setup.css";

export default function VoidNamePicker({ onDone, onBack, pending = false, error, title = "A name that feels like you.", description = "Choose an alias for your posts and replies. This will be your fixed name in Unsent.", confirmLabel = "This is my alias" }) {
  const [options, setOptions] = useState(() => generateNames());
  const [selected, setSelected] = useState("");
  return <div className="alias-setup-root"><form className="alias-setup-card" onSubmit={event => { event.preventDefault(); if (selected && !pending) onDone(selected); }} aria-busy={pending}>
    <Brand /><span className="eyebrow">YOUR NAME IN THE VOID</span><h1>{title}</h1><p>{description}</p>
    <fieldset disabled={pending}><legend className="sr-only">Choose your alias</legend>{options.map(name => <label key={name} className={`alias-option ${selected === name ? "selected" : ""}`}><input type="radio" name="alias" value={name} checked={selected === name} onChange={() => setSelected(name)} required /><AliasAvatar alias={name} /><span>{name}</span>{selected === name && <Icon name="spark" size={16} />}</label>)}</fieldset>
    <button type="button" className="quiet-link alias-regenerate" disabled={pending} onClick={() => { setOptions(generateNames()); setSelected(""); }}><Icon name="spark" size={16} /> Generate other names</button>
    {error && <p className="inline-error" role="alert">{error}</p>}
    <button className="primary-button" type="submit" disabled={!selected || pending}>{pending ? "Saving your alias…" : confirmLabel}<Icon name="arrow" size={16} /></button>
    {onBack && <button className="quiet-link alias-back" type="button" disabled={pending} onClick={onBack}>Back</button>}
  </form></div>;
}
