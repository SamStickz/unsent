import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mockFeed } from "../lib/mockFeed";
import { useLang } from "../lib/LangContext";
import { LANGUAGES } from "../lib/lang";
import ThemeToggle from "../components/ThemeToggle";
import LogoutButton from "../components/LogoutButton";
import AliasAvatar from "../components/AliasAvatar";
import Icon from "../components/Icon";
import { usePostPreferences, changePostPreference } from "../lib/postPreferences";

export default function Profile() {
  const preferences = usePostPreferences();
  const [postCount, setPostCount] = useState(0);
  const { lang, chooseLang } = useLang();
  const [identity, setIdentity] = useState({ loading: true, alias: null, error: false });
  useEffect(() => {
    let active = true;
    mockFeed.load().then(data => {
      if (active) { setIdentity({ loading: false, alias: data.alias, error: false }); setPostCount(data.posts.filter(post => post.is_own).length); }
    }).catch(() => {
      if (active) setIdentity({ loading: false, alias: null, error: true });
    });
    return () => { active = false; };
  }, []);
  return <div className="mobile-page profile-page">
    <p className="page-kicker">JUST FOR YOU</p><h1>Your space.</h1><p className="page-description">Your alias, your preferences, your own pace.</p>
    <section className="profile-panel identity-panel" aria-label="Your anonymous identity"><AliasAvatar alias={identity.alias || "quiet stranger"} size={58} /><div><h2>{identity.loading ? "Finding your alias…" : identity.error ? "Alias unavailable" : identity.alias || "A name of your own"}</h2><p>{identity.error ? "We couldn’t load your alias. Please try again later." : "A generated alias for this session. Your real name isn’t shown on feed posts."}</p>{!identity.loading && !identity.alias && !identity.error && <Link to="/app/void">Choose your generated alias →</Link>}</div></section>
    <section className="profile-activity" aria-label="Your activity"><Link to="/app/posts"><Icon name="message" size={21} /><strong>{postCount}</strong><span>Your Void posts</span><small>Shared with the community <Icon name="arrow" size={13} /></small></Link><Link to="/app/saved"><Icon name="bookmark" size={21} /><strong>{preferences.saved.size}</strong><span>Saved posts</span><small>Voices to return to <Icon name="arrow" size={13} /></small></Link></section>
    <p className="profile-demo">Demo activity resets on reload. Private letters stay separate in Keep.</p>
    <section className="profile-panel" aria-labelledby="preferences-heading"><h2 id="preferences-heading">Make yourself comfortable</h2><div className="preference-row"><div><h3>Appearance</h3><p>Choose light or dark mode.</p></div><ThemeToggle /></div><div className="preference-row"><label htmlFor="profile-language">Language</label><select id="profile-language" value={lang || "en"} onChange={e => chooseLang(e.target.value)}>{Object.entries(LANGUAGES).map(([code, value]) => <option key={code} value={code}>{value.native}</option>)}</select></div></section>
    <section className="profile-panel"><h2>Your words, your choice</h2><p>Letters and Keep are your private writing space. The Void shows posts deliberately shared in The Void under generated aliases.</p><Link to="/app/entries" className="profile-link">Visit your kept writing →</Link></section>
    {(preferences.hidden.size > 0 || preferences.muted.size > 0) && <section className="profile-panel"><h2>Your feed controls</h2><p>Hidden posts and muted aliases stay out of your feed for this demo session.</p>{preferences.hidden.size > 0 && <div className="preference-row"><span>{preferences.hidden.size} hidden posts</span><button className="quiet-link" onClick={() => [...preferences.hidden].forEach(id => changePostPreference("hidden", id))}>Restore hidden posts</button></div>}{[...preferences.muted].map(alias => <div className="preference-row" key={alias}><span>{alias}</span><button className="quiet-link" onClick={() => changePostPreference("muted", alias)}>Unmute</button></div>)}</section>}
    <section className="profile-panel"><h2>Account</h2><p>You’re signed in. Sign out when you’re finished on a shared device.</p><LogoutButton /></section>
  </div>;
}
