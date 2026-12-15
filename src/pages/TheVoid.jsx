import { useTranslate } from "../lib/LangContext";
import { isPostVisible } from "../lib/safetyStore";
import { useFeedScroll } from "../lib/useFeedScroll";
import { postPath, rememberFeedPosition } from "../lib/conversationNavigation";
import { useDraftField } from "../lib/drafts";
import { usePostPreferences } from "../lib/postPreferences";
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import PostCard from "../components/PostCard";
import AliasAvatar from "../components/AliasAvatar";
import Icon from "../components/Icon";
import { mockFeed } from "../lib/mockFeed";

const PROMPTS = [
  ["THE WORDS LEFT OVER", "What do you wish you could say to them?"],
  ["A SMALL RELEASE", "What are you ready to stop carrying?"],
  ["SOMETHING UNSPOKEN", "What does no one know you’re going through?"],
  ["A LITTLE LIGHT", "What’s quietly getting better?"],
];

const MOODS = [
  "still hurting",
  "finding peace",
  "letting go",
  "missing you",
  "finally free",
  "not yet ready",
  "grateful now",
  "just numb",
];

export default function TheVoid({ home = false }) {
  const tr = useTranslate();
  const preferences = usePostPreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const explorePath = "/app/void";
  const carousel = useRef(null);
  const composer = useRef(null);
  const location = useLocation();
  const source = location.pathname + location.search;
  const requestedMood = searchParams.get("feeling");
  const feedMood = !home && MOODS.includes(requestedMood) ? requestedMood : "all";
  const setFeedMood = value => {
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete("feeling"); else next.set("feeling", value);
    setSearchParams(next, { replace: true });
  };
  const [activePrompt, setActivePrompt] = useState(0);
  const [error, setError] = useState("");
  const requestedSort = searchParams.get("sort");
  const sort = (home ? ["highlights", "latest", "own"] : ["latest", "felt"]).includes(requestedSort) ? requestedSort : home ? "highlights" : "latest";
  const setSort = value => { const next = new URLSearchParams(searchParams); next.set("sort", value); setSearchParams(next, { replace: true }); };
  const search = searchParams.get("q") || "";
  const setSearch = value => { const next = new URLSearchParams(searchParams); if (value) next.set("q", value); else next.delete("q"); setSearchParams(next, { replace: true }); };
  const [expandedPrompts, setExpandedPrompts] = useState(false);
  const [voidName, setVoidName] = useState(null);
  const [loadingName, setLoadingName] = useState(true);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  useFeedScroll(!loadingPosts);
  const [content, setContent] = useDraftField("void.content", "");
  const [mood, setMood] = useDraftField("void.mood", null);
  const [posting, setPosting] = useState(false);
  const [reacting, setReacting] = useState(new Set());
  const [myMeToos, setMyMeToos] = useState(new Set());
  const [composing, setComposing] = useState(() => searchParams.get("compose") === "1");

  useEffect(() => {
    let active = true;
    mockFeed.load().then(data => {
      if (!active) return;
      setVoidName(data.alias);
      setPosts(data.posts);
      setMyMeToos(data.reactions);
      setLoadingName(false);
      setLoadingPosts(false);
    }).catch(() => {
      if (active) { setError("The Void couldn’t load. Refresh to try again."); setLoadingName(false); setLoadingPosts(false); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const showComposer = () => {
      setComposing(true);
      requestAnimationFrame(() => composer.current?.querySelector("textarea")?.focus());
    };
    window.addEventListener("unsent:compose", showComposer);
    return () => window.removeEventListener("unsent:compose", showComposer);
  }, []);

  const handlePost = async () => {
    if (!content.trim() || posting) return;
    setPosting(true);
    setError("");
    try {
      const post = await mockFeed.create({ content, mood });
      setPosts(previous => [post, ...previous]);
      setContent(""); setMood(null); setComposing(false); setSearchParams(new URLSearchParams(home ? "sort=latest" : ""), { replace: true });
    } catch { setError("Your words weren’t added. They’re still here — please try again."); }
    finally { setPosting(false); }
  };
  const handleMeToo = async post => {
    if (reacting.has(post.id)) return;
    setReacting(previous => new Set([...previous, post.id]));
    try {
      const result = await mockFeed.react(post.id);
      setMyMeToos(result.reactions);
      setPosts(previous => previous.map(item => item.id === post.id ? result.post : item));
    } catch { setError("That reaction didn’t save. Please try again."); }
    finally { setReacting(previous => { const next = new Set(previous); next.delete(post.id); return next; }); }
  };
  const visiblePosts = posts.filter(post => isPostVisible(post, preferences));
  const controlsEmpty = posts.length > 0 && visiblePosts.length === 0;
  const featuredPosts = [...visiblePosts].filter(post => !post.is_own && post.reply_count > 0).sort((a, b) => b.reply_count - a.reply_count).slice(0, 2);
  const homePosts = sort === "own" ? visiblePosts.filter(post => post.is_own) : sort === "highlights" ? [...visiblePosts].sort((a, b) => Number(!!b.is_own) - Number(!!a.is_own) || b.me_too - a.me_too).slice(0, 6) : visiblePosts;
  const filteredPosts = (home ? homePosts : visiblePosts).filter(post => (feedMood === "all" || post.mood === feedMood) && `${post.content} ${post.void_name}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => sort === "felt" ? b.me_too - a.me_too : sort === "highlights" ? 0 : new Date(b.created_at) - new Date(a.created_at));

  const openComposer = () => {
    setComposing(true);
    requestAnimationFrame(() => composer.current?.querySelector("textarea")?.focus());
  };

  if (loadingName) return <div className="feed-loading" role="status"><span>{tr("Finding your corner…")}</span><div /><div /><div /></div>;

  return <div className={`social-feed ${home ? "home-feed" : "explore-feed"}`}>
    <div className="social-layout"><div className="social-main">
      <header className="feed-heading"><div><span className="eyebrow">{home ? tr("YOUR FRONT PAGE") : tr("EVERY FEELING HAS A PLACE")}</span><h1>{home ? tr("A little less alone.") : tr("The Void")}</h1><p>{home ? tr("Good words. Familiar feelings. A corner of your own.") : tr("Find a voice that sounds a little like yours.")}</p></div>{home && <Link className="quiet-link" to={explorePath}>{tr("Explore ")}<Icon name="arrow" size={15} /></Link>}</header>
      {!home && <section className="feeling-directory" aria-label={tr("Discover feelings")}><div className="search-field"><Icon name="search" /><label className="sr-only" htmlFor="void-search">{tr("Search The Void")}</label><input id="void-search" type="search" placeholder={tr("A word, a feeling, a familiar thought…")} value={search} onChange={event => setSearch(event.target.value)} /></div><div className="topic-grid">{["missing you", "finding peace", "letting go", "grateful now"].map((item, index) => <button key={tr(item)} className={`topic-card topic-${index}`} aria-pressed={feedMood === item} onClick={() => setFeedMood(feedMood === item ? "all" : item)}><span className="topic-orbit" aria-hidden="true"><i /><i /></span><strong>{tr(item)}</strong><small>{visiblePosts.filter(post => post.mood === item).length}{tr(" conversations ")}<Icon name="up" size={13} /></small></button>)}</div></section>}
      <section className={`composer ${composing ? "composer-open" : ""}`} aria-label={tr("Anonymous post")} ref={composer}>
        {!composing ? <button className="composer-trigger" onClick={openComposer}><AliasAvatar alias={voidName} size={34} /><span>{content.trim() ? tr("Continue your draft") : tr("What’s on your mind, {name}?", { name: voidName?.split(" ")[0] })}</span><span className="composer-plus"><Icon name="plus" size={17} /></span></button> : <><div className="composer-heading"><div><span className="eyebrow">{tr("A LITTLE RELEASE")}</span><h2>{tr("Put it into words.")}</h2></div><button className="icon-button" aria-label={tr("Collapse draft")} disabled={posting} onClick={() => setComposing(false)}><Icon name="close" /></button></div><label htmlFor="void-content" className="sr-only">{tr("Your anonymous post")}</label><textarea id="void-content" value={content} onChange={event => setContent(event.target.value)} placeholder={tr(PROMPTS[activePrompt][1])} autoFocus /><span className="field-caption">{tr("How does it feel?")}</span><div className="mood-options">{MOODS.map(item => <button key={tr(item)} aria-pressed={mood === item} onClick={() => setMood(mood === item ? null : item)}>{tr(item)}</button>)}</div><div className="composer-footer"><span>{tr("Shared as ")}<b>{voidName}</b><small>{tr("Demo posts reset on reload. Drafts stay in this browser tab.")}</small></span><button className="primary-button" disabled={!content.trim() || posting} onClick={handlePost}>{posting ? tr("Posting…") : tr("Post to The Void")}<Icon name="arrow" size={16} /></button></div></>}
      </section>
      {home && <section className="featured-section" aria-label={tr("Featured conversations")}><div className="section-caption"><h2>{tr("Worth a moment")}</h2><span>{tr("Conversations to sit with")}</span></div><div className="featured-row">{featuredPosts.map(post => <Link className="featured-note" key={post.id} to={postPath(post.id)} state={{ from: source }} onClick={() => rememberFeedPosition(source, window.scrollY)}><span className="featured-category"><i />{tr(post.mood)}</span><p>{post.content.split("\n")[0]}</p><span className="featured-note-footer">{post.void_name}<span><Icon name="message" size={12} />{post.reply_count}</span></span></Link>)}</div></section>}
      {home && <section className="prompt-section" aria-label={tr("Writing prompts")}><button className="prompt-toggle" aria-expanded={expandedPrompts} onClick={() => setExpandedPrompts(value => !value)}><Icon name="spark" size={15} /><span>{tr("Not sure where to start?")}</span><b>{expandedPrompts ? tr("Close prompts") : tr("Try a prompt")}</b><Icon name="arrow" size={14} /></button>{expandedPrompts && <><div className="prompt-carousel" ref={carousel} onScroll={event => { const cards = [...event.currentTarget.children]; if (cards.length) setActivePrompt(Math.min(cards.length - 1, Math.round(event.currentTarget.scrollLeft / (cards[0].offsetWidth + 12)))); }}>{PROMPTS.map(([label, text], index) => <button key={tr(label)} className="prompt-card" onClick={() => { setActivePrompt(index); openComposer(); }}><span className="eyebrow">{tr(label)}</span><p>{tr(text)}</p><span>{tr("Write from here ")}<Icon name="up" size={16} /></span></button>)}</div><div className="carousel-dots">{PROMPTS.map(([label], index) => <button key={tr(label)} aria-label={tr("Show prompt {number}", { number: index + 1 })} aria-current={activePrompt === index ? "true" : undefined} onClick={() => { const card = carousel.current.children[index]; carousel.current.scrollTo({ left: card.offsetLeft - carousel.current.children[0].offsetLeft, behavior: "smooth" }); }} />)}</div></> }</section>}
      {error && <p className="inline-error" role="alert">{tr(error)}</p>}
      <section className="feed-list" aria-label={tr("Posts from The Void")}><div className="feed-toolbar"><div role="group" aria-label={home ? tr("Home feed") : tr("Sort posts")}>{(home ? [["highlights", "Highlights"], ["latest", "Latest"], ["own", "My posts"]] : [["latest", "Latest"], ["felt", "Most felt"]]).map(([value, label]) => <button key={value} aria-pressed={sort === value} onClick={() => setSort(value)}>{tr(label)}</button>)}</div><span>{filteredPosts.length}{tr(" posts")}</span></div>
      {!home && <div className="feed-filters" aria-label={tr("Filter posts by feeling")}><button aria-pressed={feedMood === "all"} onClick={() => setFeedMood("all")}>{tr("All feelings")}</button>{MOODS.map(item => <button key={tr(item)} aria-pressed={feedMood === item} onClick={() => setFeedMood(item)}>{tr(item)}</button>)}</div>}
      {loadingPosts ? <p className="feed-status" role="status">{tr("Listening…")}</p> : filteredPosts.length === 0 ? <div className="feed-empty"><Icon name="message" size={30} /><h2>{controlsEmpty ? tr("Your feed is quiet.") : home && sort === "own" ? tr("Your first words belong here.") : tr("No words found, just yet.")}</h2><p>{controlsEmpty ? tr("Your feed controls are hiding the available posts. You can review them in Profile.") : home ? tr("You don’t have to find the perfect way to say it.") : tr("Try another feeling or a different search.")}</p>{controlsEmpty ? <Link className="quiet-link" to="/app/safety">{tr("Manage controls")}<Icon name="arrow" size={15} /></Link> : <button className="quiet-link" onClick={() => { if (home) openComposer(); else { const next = new URLSearchParams(); setSearchParams(next, { replace: true }); } }}>{home ? tr("Write a post") : tr("Clear filters")}<Icon name="arrow" size={15} /></button>}</div> : filteredPosts.map(post => <PostCard key={post.id} post={post} reacted={myMeToos.has(post.id)} reacting={reacting.has(post.id)} onReact={handleMeToo} />)}
      </section><p className="feed-end">{tr("You’re all caught up. Take a little of the quiet with you.")}</p><p className="demo-note">{tr("Demo content · Posts and replies reset on reload.")}</p>
    </div><aside className="feed-sidebar" aria-label={tr("Your quiet corner")}><section className="aside-welcome"><span className="aside-emblem" aria-hidden="true"><Icon name="message" size={23} /></span><span className="eyebrow">{tr("A PLACE FOR THE UNSPOKEN")}</span><h2>{tr("Different lives.")}<br /><em>{tr("Familiar feelings.")}</em></h2><p>{tr("The words you never sent might be the words someone else needs to hear.")}</p><button className="primary-button" onClick={openComposer}>{tr("Leave a thought ")}<Icon name="plus" size={16} /></button><span className="aside-footnote">{tr("Real feelings. No real names.")}</span></section>
    <section className="aside-block"><div className="section-caption"><h2>{home ? tr("Find your corner") : tr("All the feelings")}</h2><Icon name="spark" size={14} /></div><div className="feeling-links">{MOODS.map((item, index) => <Link key={tr(item)} to={`${explorePath}?feeling=${encodeURIComponent(item)}`} aria-current={!home && feedMood === item ? "true" : undefined}><span className={`feeling-dot tone-${index % 4}`} /><span>{tr(item)}</span><Icon name="up" size={13} /></Link>)}</div></section>

    <section className="aside-block care-note"><Icon name="heart" size={18} /><h2>{tr("A little care goes a long way.")}</h2><p>{tr("Keep real names out of it. Speak from your experience. Leave room for someone else’s.")}</p><Link to="/app"><Icon name="lock" size={13} />{tr("Some words can stay just yours.")}</Link></section><p className="aside-colophon">unsent. <span>{tr("a little less to carry.")}</span></p>
    </aside></div>
  </div>;
}
