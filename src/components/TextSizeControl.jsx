import { useId } from "react";
import { TEXT_SIZES, useTextSize } from "../lib/TextSizeContext";

export default function TextSizeControl({ compact = false }) {
  const { size, chooseSize } = useTextSize();
  const id = useId();
  return <label className={`text-size-control ${compact ? "compact" : ""}`} htmlFor={id}><span className={compact ? "sr-only" : ""}>Text size</span><select id={id} aria-label="Text size" value={size} onChange={event => chooseSize(event.target.value)}>{TEXT_SIZES.map(value => <option key={value} value={value}>{value}%</option>)}</select></label>;
}
