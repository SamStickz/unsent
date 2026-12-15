import { useTranslate } from "../lib/LangContext";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mockFeed } from "../lib/mockFeed";
import { useLang } from "../lib/LangContext";
import { LANGUAGES } from "../lib/lang";
import ThemeToggle from "../components/ThemeToggle";
import LogoutButton from "../components/LogoutButton";
import AliasAvatar from "../components/AliasAvatar";
import Icon from "../components/Icon";
import { usePostPreferences } from "../lib/postPreferences";

export default function Profile() {
  const tr = useTranslate();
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
    <p className="page-kicker">{tr("JUST FOR YOU")}</p><h1>{tr("Your space.")}</h1><p className="page-description">{tr("Your alias, your preferences, your own pace.")}</p>
    <section className="profile-panel identity-panel" aria-label={tr("Your anonymous identity")}><AliasAvatar alias={identity.alias || "quiet stranger"} size={58} /><div><h2>{identity.loading ? tr("Finding your alias…") : identity.error ? tr("Alias unavailable") : identity.alias || tr("A name of your own")}</h2>{identity.error && <p>{tr("We couldn’t load your alias. Please try again later.")}</p>}{!identity.loading && !identity.alias && !identity.error && <Link to="/choose-alias">{tr("Choose your alias →")}</Link>}</div></section>
    <section className="profile-activity" aria-label={tr("Your activity")}><Link to="/app/posts"><Icon name="message" size={21} /><strong>{postCount}</strong><span>{tr("Your Void posts")}</span><small>{tr("Shared with the community ")}<Icon name="arrow" size={13} /></small></Link><Link to="/app/saved"><Icon name="bookmark" size={21} /><strong>{preferences.saved.size}</strong><span>{tr("Saved posts")}</span><small>{tr("Voices to return to ")}<Icon name="arrow" size={13} /></small></Link></section>
    <p className="profile-demo">{tr("Demo activity resets on reload. Private letters stay separate in Keep.")}</p>
    <section className="profile-panel" aria-labelledby="preferences-heading"><h2 id="preferences-heading">{tr("Make yourself comfortable")}</h2><div className="preference-row"><div><h3>{tr("Appearance")}</h3><p>{tr("Choose light or dark mode.")}</p></div><ThemeToggle /></div><div className="preference-row"><label htmlFor="profile-language">{tr("Language")}</label><select id="profile-language" value={lang || "en"} onChange={e => chooseLang(e.target.value)}>{Object.entries(LANGUAGES).map(([code, value]) => <option key={code} value={code}>{value.native}</option>)}</select></div></section>
    <section className="profile-panel"><h2>{tr("Your words, your choice")}</h2><p>{tr("Letters and Keep are your private writing space. The Void shows posts deliberately shared in The Void under generated aliases.")}</p><Link to="/app/entries" className="profile-link">{tr("Visit your kept writing →")}</Link></section>
    <section className="profile-panel"><h2>{tr("Safety & feed controls")}</h2><p>{tr("Manage blocked and muted aliases, restore hidden posts, and review demo reports.")}</p><Link className="profile-link" to="/app/safety">{tr("Manage your controls ")}<Icon name="arrow" size={13} /></Link></section>
    <section className="profile-panel"><h2>{tr("Account")}</h2><p>{tr("You’re signed in. Sign out when you’re finished on a shared device.")}</p><LogoutButton /></section>
  </div>;
}
