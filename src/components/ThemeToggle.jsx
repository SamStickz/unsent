import { useTranslate } from "../lib/LangContext";
import Icon from "./Icon";
import { useTheme } from "../lib/ThemeContext";

export default function ThemeToggle() {
  const tr = useTranslate();
  const { theme, setTheme } = useTheme();
  return <button className="theme-toggle" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={tr(theme === "light" ? "Switch to dark mode" : "Switch to light mode")}><Icon name={theme === "light" ? "moon" : "sun"} size={19} /><span>{theme === "light" ? tr("Dark mode") : tr("Light mode")}</span></button>;
}
