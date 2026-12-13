import Icon from "./Icon";
import { useTheme } from "../lib/ThemeContext";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <button className="theme-toggle" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}><Icon name={theme === "light" ? "moon" : "sun"} size={19} /><span>{theme === "light" ? "Dark mode" : "Light mode"}</span></button>;
}
