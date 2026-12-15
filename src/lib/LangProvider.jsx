import { useCallback, useEffect, useState } from "react";
import { LangContext } from "./LangContext";
import { t } from "../lib/lang";
import { translateInterface } from "./interfaceTranslations";


export default function LangProvider({ children }) {
  const [lang, setLang] = useState(
    () => { try { const code = localStorage.getItem("unsent_lang"); return code && t[code] ? code : null; } catch { return null; } },
  );

  const chooseLang = (code) => {
    if (!t[code]) return;
    try { localStorage.setItem("unsent_lang", code); } catch { /* Language selection still works for this visit. */ }
    setLang(code);
  };

  const tr = useCallback((text, values) => translateInterface(lang || "en", text, values), [lang]);
  useEffect(() => { document.documentElement.lang = lang || "en"; }, [lang]);

  return (
    <LangContext.Provider
      value={{ lang, chooseLang, tr, t: lang ? t[lang] : t["en"] }}
    >
      {children}
    </LangContext.Provider>
  );
}

