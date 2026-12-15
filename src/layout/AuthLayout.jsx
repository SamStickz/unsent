import ThemeToggle from "../components/ThemeToggle";
import TextSizeControl from "../components/TextSizeControl";
import SkipLink from "../components/SkipLink";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return <div className="auth-root"><SkipLink target="auth-main" /><div className="auth-theme"><TextSizeControl compact /><ThemeToggle /></div><main id="auth-main" tabIndex={-1}><Outlet /></main></div>;
}
