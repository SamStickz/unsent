import { useTranslate } from "../lib/LangContext";
import SkipLink from "../components/SkipLink";
import { useTabBarSpace } from "../lib/useTabBarSpace";
import SafetyProvider from "../components/SafetyProvider";
import { useMobileKeyboard } from "../lib/useMobileKeyboard";
import Brand from "../components/Brand";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { selectionFeedback } from "../lib/native";
import { useLang } from "../lib/LangContext";
import { LANGUAGES } from "../lib/lang";
import Icon from "../components/Icon";
import NavIcon from "../components/NavIcon";
import ThemeToggle from "../components/ThemeToggle";
import LogoutButton from "../components/LogoutButton";
import "../styles/social.css";
import "../styles/platform-tabs.css";

const baseTabs = [
  { to: "/app/home", label: "Home", icon: "home" },
  { to: "/app/void", label: "The Void", icon: "feed" },
  { to: "/app", label: "Letters", icon: "write", end: true },
  { to: "/app/entries", label: "Keep", icon: "keep" },
  { to: "/app/profile", label: "Profile", icon: "profile" },
];

export default function AppLayout() {
  const tr = useTranslate();
  useMobileKeyboard();
  const navigate = useNavigate();
  const location = useLocation();
  useLayoutEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); document.getElementById("app-main")?.focus({ preventScroll: true }); }, [location.pathname]);
  const tabs = baseTabs.map(tab => ({ ...tab, end: tab.to !== "/app/void" }));
  const menuTabs = [...tabs.slice(0, 2), { to: "/app/spaces", label: "Spaces", icon: "spaces", end: true }, ...tabs.slice(2)];
  const { lang, chooseLang } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const drawer = useRef(null);
  const bottomBar = useRef(null);
  useTabBarSpace(bottomBar);
  const trigger = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    const menuTrigger = trigger.current;
    const drawerElement = drawer.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
      if (event.key === "Tab") {
        const items = drawer.current.querySelectorAll('a[href], button:not(:disabled), select:not(:disabled)');
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === drawer.current)) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    };
    const onBack = event => { event.preventDefault(); setMenuOpen(false); };
    window.addEventListener("unsent:back", onBack);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("unsent:back", onBack);
      document.removeEventListener("keydown", onKey);
      if (document.activeElement === document.body || drawerElement?.contains(document.activeElement)) menuTrigger?.focus();
    };
  }, [menuOpen]);
  return (
    <SafetyProvider><div className="app-root"><SkipLink target="app-main" />
      <header className="app-header" inert={menuOpen}><div className="app-header-inner"><div className="header-leading">
        <button ref={trigger} className="icon-button menu-trigger" onClick={() => setMenuOpen(true)} aria-label={tr("Open menu")} aria-expanded={menuOpen} aria-controls="app-drawer"><Icon name="menu" size={22} /></button>
        <NavLink to="/app/home" className="app-brand" aria-label={tr("Unsent home")}><Brand /></NavLink>
      </div><form className="header-search" onSubmit={event => { event.preventDefault(); const query = new FormData(event.currentTarget).get("q").trim(); navigate(`/app/void${query ? `?q=${encodeURIComponent(query)}` : ""}`); }}><Icon name="search" size={17} /><label className="sr-only" htmlFor="global-search">{tr("Search The Void")}</label><input id="global-search" name="q" key={location.search} defaultValue={new URLSearchParams(location.search).get("q") || ""} placeholder={tr("Find a familiar feeling")} type="search" /></form><div className="header-actions"><NavLink className="header-create" aria-label={tr("Post to The Void")} to="/app/void?compose=1" onClick={() => { if (location.pathname === "/app/void") window.dispatchEvent(new Event("unsent:compose")); }}><Icon name="plus" size={17} /><span>{tr("Post to The Void")}</span></NavLink><ThemeToggle /><NavLink className="header-profile" to="/app/profile" aria-label={tr("Your profile")}><NavIcon name="profile" /></NavLink></div></div></header>
      <nav className="desktop-rail" aria-label={tr("Desktop navigation")} inert={menuOpen}><span className="rail-label">{tr("COMMUNITY")}</span>{menuTabs.slice(0, 3).map(tab => <NavLink key={tab.to} to={tab.to} end={tab.end} onClick={selectionFeedback}><NavIcon name={tab.icon} /><span>{tr(tab.label)}</span></NavLink>)}<span className="rail-label rail-personal">{tr("JUST FOR YOU")}</span>{tabs.slice(2).map(tab => <NavLink key={tab.to} to={tab.to} end={tab.end} onClick={selectionFeedback}><NavIcon name={tab.icon} /><span>{tr(tab.label === "Keep" ? "Keep for Future" : tab.label)}</span></NavLink>)}<div className="rail-note"><Icon name="lock" size={18} /><p>{tr("Some words are")}<br />{tr("only for you.")}</p><NavLink to="/app">{tr("Write a letter ")}<Icon name="arrow" size={13} /></NavLink></div></nav>
      <main id="app-main" className="app-main" aria-label={tr(location.pathname.startsWith("/app/void/post/") ? tr("Conversation") : ({ "/app/home": "Home", "/app/void": "The Void", "/app": "Private letters", "/app/entries": "Keep", "/app/profile": "Profile", "/app/safety": "Safety and feed controls", "/app/spaces": "Spaces preview", "/app/saved": "Saved posts", "/app/posts": "Your posts" })[location.pathname] || "Your space")} tabIndex={-1} inert={menuOpen}><Outlet /></main>
      <nav ref={bottomBar} className="bottom-tabs" aria-label={tr("Main navigation")} inert={menuOpen}>
        {tabs.map(tab => <NavLink key={tab.to} to={tab.to} end={tab.end} onClick={selectionFeedback} className={({ isActive }) => `bottom-tab ${tab.icon === "write" ? "write-tab" : ""} ${isActive ? "active" : ""}`}><span className="tab-icon"><NavIcon name={tab.icon} /></span><span className="tab-label">{tr(tab.label)}</span></NavLink>)}
      </nav>
      {menuOpen && <div className="drawer-layer">
        <div className="drawer-backdrop" onClick={() => setMenuOpen(false)} />
        <aside id="app-drawer" className="side-drawer" role="dialog" aria-modal="true" aria-label={tr("Unsent menu")} tabIndex={-1} ref={drawer}>
          <div className="drawer-heading"><span className="drawer-brand"><Brand /></span><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label={tr("Close menu")}><Icon name="close" /></button></div>
          <p className="drawer-note">{tr("For everything you never sent.")}<br />{tr("And everything you’re still holding.")}</p>
          <nav aria-label={tr("Explore Unsent")}>{menuTabs.map(tab => <NavLink key={tab.to} to={tab.to} end={tab.end} onClick={() => setMenuOpen(false)}><span className="tab-icon"><NavIcon name={tab.icon} /></span>{tr(tab.label)}</NavLink>)}</nav>
          <div className="drawer-settings"><label htmlFor="app-language">{tr("Your language")}</label><select id="app-language" value={lang || "en"} onChange={e => chooseLang(e.target.value)}>{Object.entries(LANGUAGES).map(([code, value]) => <option key={code} value={code}>{value.native}</option>)}</select></div>
          <p className="drawer-privacy">{tr("Letters and Keep are private. Use Post to The Void to share under your generated alias.")}</p>
          <LogoutButton />
        </aside>
      </div>}
    </div></SafetyProvider>
  );
}
