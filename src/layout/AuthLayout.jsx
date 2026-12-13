import ThemeToggle from "../components/ThemeToggle";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .auth-root {
          min-height: 100vh;
          background-color: var(--bg);
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
      <div className="auth-root">
        <div className="auth-theme"><ThemeToggle /></div>
        <Outlet />
      </div>
    </>
  );
}
