import { useTranslate } from "../lib/LangContext";
import SkipLink from "./SkipLink";
import Brand from "./Brand";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../lib/LangContext";
import { LANGUAGES } from "../lib/lang";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";

export default function Onboarding({ onDone }) {
  const tr = useTranslate();
  const [current, setCurrent] = useState(0);
  const { lang, chooseLang } = useLang();
  const heading = useRef(null);
  const slides = [
    { symbol: "✎", label: "ROOM FOR YOUR WORDS", title: "Some words just need somewhere to go.", body: "The message you never sent. The feeling you can’t quite name. Unsent gives you a little space to put it all into words.", detail: "No perfect words needed. Start wherever you are." },
    { symbol: "◌", label: "LET A LITTLE GO", title: "Different lives. Familiar feelings.", body: "Release a thought into The Void and read words from people who might feel the same. A generated alias gives your words a name without showing your real one.", detail: "Only what you choose to post goes into The Void." },
    { symbol: "▱", label: "SOMETHING JUST FOR YOU", title: "Keep the words you’re not ready to share.", body: "Write privately to someone, to who you used to be, or to your future self. Keep your writing in your own space and return when you’re ready.", detail: "Private writing and public posts are separate choices." },
  ];
  const slide = slides[current];
  const finish = () => { try { localStorage.setItem("unsent_onboarded", "true"); } catch { /* Onboarding can continue without storage. */ } onDone(); };
  const goTo = (index) => {
    setCurrent(index);
    requestAnimationFrame(() => heading.current?.focus());
  };
  return <div className="welcome-page"><SkipLink target="onboarding-main" />
    <header className="welcome-header"><Link to="/" className="welcome-brand" aria-label={tr("Unsent home")}><Brand tagline /></Link><div className="welcome-preferences"><ThemeToggle /></div></header>
    <main id="onboarding-main" tabIndex={-1} className="welcome-main"><section className="welcome-editorial" aria-label={tr("A place for your words")}><div className="editorial-topline"><span>{tr("THE THINGS WE NEVER SENT")}</span><Icon name="spark" size={22} /></div><h2>{tr("A little less")}<br />{tr("to ")}<em>{tr("carry.")}</em></h2><p>{tr("There’s a place for the words")}<br />{tr("you’ve been holding onto.")}</p><div className="letter-stack" aria-hidden="true"><div className="letter-sheet letter-back" /><div className="letter-sheet letter-middle" /><div className="letter-sheet letter-front"><span>{tr("to the things we never said,")}</span><p>{tr("I’m learning that getting it out and sending it are two different kinds of courage.")}</p><div><i /><span>{tr("some words just need a place.")}</span></div></div></div><span className="editorial-bottom">{tr("Real feelings. No real names.")}</span></section><section className="welcome-steps">
      <div className="welcome-copy" aria-live="polite"><span className="welcome-step-number">0{current + 1}<i>/ 03</i></span><p className="welcome-eyebrow">{tr(slide.label)}</p><h1 tabIndex={-1} ref={heading}>{tr(slide.title)}</h1><p className="welcome-description">{tr(slide.body)}</p><p className="welcome-detail"><Icon name="lock" size={14} />{tr(slide.detail)}</p></div>
      <nav className="welcome-progress" aria-label={tr("Onboarding steps")}>{slides.map((item, index) => <button key={item.label} aria-label={tr("Step {number}: {label}", { number: index + 1, label: tr(item.label).toLowerCase() })} aria-current={current === index ? "step" : undefined} onClick={() => goTo(index)}><span /></button>)}</nav>
      <div className="welcome-actions">{current > 0 && <button className="welcome-back" onClick={() => goTo(current - 1)}>{tr("Back")}</button>}<button className="welcome-next" onClick={() => current === slides.length - 1 ? finish() : goTo(current + 1)}>{current === slides.length - 1 ? tr("Sign in to your space") : tr("Make yourself at home")}<Icon name="arrow" size={18} /></button></div>
      <p className="welcome-signin">{tr("Already have a space? ")}<Link to="/login">{tr("Sign in")}</Link><span>{tr("New here? ")}<Link to="/signup">{tr("Create an account")}</Link></span></p>
    </section></main>
    <footer className="welcome-footer"><span>{current + 1}{tr(" of ")}{slides.length}{tr(" · Take your time.")}</span><label>{tr("Language ")}<select aria-label={tr("Language")} value={lang || "en"} onChange={e => chooseLang(e.target.value)}>{Object.entries(LANGUAGES).map(([code, value]) => <option key={code} value={code}>{value.native}</option>)}</select></label></footer>
  </div>;
}
