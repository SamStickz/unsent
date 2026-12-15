import { useEffect, useState } from "react";
import { TEXT_SIZES, TextSizeContext } from "./TextSizeContext";

export default function TextSizeProvider({ children }) {
  const [size, setSize] = useState(() => {
    try { const stored = Number(localStorage.getItem("unsent_text_size")); return TEXT_SIZES.includes(stored) ? stored : 100; }
    catch { return 100; }
  });
  useEffect(() => { document.documentElement.dataset.textSize = String(size); }, [size]);
  const chooseSize = value => {
    const next = Number(value);
    if (!TEXT_SIZES.includes(next)) return;
    setSize(next);
    try { localStorage.setItem("unsent_text_size", String(next)); } catch { /* The current choice still works. */ }
  };
  return <TextSizeContext.Provider value={{ size, chooseSize }}>{children}</TextSizeContext.Provider>;
}
