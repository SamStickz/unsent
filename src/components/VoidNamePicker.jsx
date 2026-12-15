import { useTranslate } from "../lib/LangContext";
import { useEffect, useRef, useState } from "react";
import Brand from "./Brand";
import AliasAvatar from "./AliasAvatar";
import Icon from "./Icon";
import { generateNames } from "../lib/aliasNames";
import "../styles/alias-setup.css";

export default function VoidNamePicker({ onDone, onBack, pending = false, error, title = "A name that feels like you.", description = "Choose an alias for your posts and replies. This will be your fixed name in Unsent.", confirmLabel = "This is my alias" }) {
  const tr = useTranslate();
  const heading = useRef(null);
  const names = useRef(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const [options, setOptions] = useState(() => generateNames());
  const [selected, setSelected] = useState("");
  return <div className="alias-setup-root"><form className="alias-setup-card" onSubmit={event => { event.preventDefault(); if (selected && !pending) onDone(selected); }} aria-busy={pending}>
    <Brand /><span className="eyebrow">{tr("YOUR NAME IN THE VOID")}</span><h1 ref={heading} tabIndex={-1}>{tr(title)}</h1><p>{tr(description)}</p>
    <fieldset ref={names} disabled={pending}><legend className="sr-only">{tr("Choose your alias")}</legend>{options.map(name => <label key={name} className={`alias-option ${selected === name ? "selected" : ""}`}><input type="radio" name="alias" value={name} checked={selected === name} onChange={() => setSelected(name)} required /><AliasAvatar alias={name} /><span>{name}</span>{selected === name && <Icon name="spark" size={16} />}</label>)}</fieldset>
    <button type="button" className="quiet-link alias-regenerate" disabled={pending} onClick={() => { setOptions(generateNames()); setSelected(""); requestAnimationFrame(() => names.current?.querySelector("input")?.focus()); }}><Icon name="spark" size={16} />{tr(" Generate other names")}</button>
    {error && <p className="inline-error" role="alert">{tr(error)}</p>}
    <button className="primary-button" type="submit" disabled={!selected || pending}>{pending ? tr("Saving your alias…") : tr(confirmLabel)}<Icon name="arrow" size={16} /></button>
    {onBack && <button className="quiet-link alias-back" type="button" disabled={pending} onClick={onBack}>{tr("Back")}</button>}
  </form></div>;
}
