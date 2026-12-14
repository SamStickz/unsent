import { isPostVisible } from "../lib/safetyStore";
import { useFeedScroll } from "../lib/useFeedScroll";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mockFeed } from "../lib/mockFeed";
import { usePostPreferences } from "../lib/postPreferences";
import PostCard from "../components/PostCard";
import Icon from "../components/Icon";

export default function PostCollection({ own = false }) {
  const preferences = usePostPreferences();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useFeedScroll(!!data);
  const [reacting, setReacting] = useState(new Set());
  useEffect(() => {
    let active = true;
    mockFeed.load().then(result => { if (active) setData(result); }).catch(() => { if (active) setError("Couldn’t load your posts. Refresh to try again."); });
    return () => { active = false; };
  }, []);
  const react = async post => {
    if (reacting.has(post.id)) return;
    setReacting(previous => new Set([...previous, post.id]));
    try {
      const result = await mockFeed.react(post.id);
      setData(previous => ({ ...previous, reactions: result.reactions, posts: previous.posts.map(item => item.id === post.id ? result.post : item) }));
    } catch { setError("Couldn’t save that reaction. Please try again."); }
    finally { setReacting(previous => { const next = new Set(previous); next.delete(post.id); return next; }); }
  };
  const selectedPosts = data?.posts.filter(post => own ? post.is_own : preferences.saved.has(post.id)) || [];
  const posts = selectedPosts.filter(post => isPostVisible(post, preferences));
  const controlsEmpty = selectedPosts.length > 0 && !posts.length;
  return <div className="collection-page">
    <Link to="/app/profile" className="quiet-link">← Your space</Link>
    <header className="collection-heading"><span className="eyebrow">{own ? "SHARED UNDER YOUR ALIAS" : "YOUR BOOKMARKS"}</span><h1>{own ? "Your Void posts" : "Saved posts"}</h1><p>{own ? "The thoughts you chose to share with The Void." : "Voices you want to come back to. Private letters live in Keep."}</p></header>
    <p className="collection-demo">Demo activity stays in this tab until reload.</p>
    {error && <p role="alert" className="inline-error">{error}</p>}
    {!data && !error ? <p role="status">Gathering your words…</p> : posts.length ? posts.map(post => <PostCard key={post.id} post={post} reacted={data.reactions.has(post.id)} reacting={reacting.has(post.id)} onReact={react} />) : !error && <div className="feed-empty"><Icon name={own ? "message" : "bookmark"} size={30} /><h2>{controlsEmpty ? "These posts are hidden by your controls." : own ? "Your first thought starts here." : "Something worth returning to."}</h2><p>{controlsEmpty ? "Your posts and bookmarks haven’t been removed. Review hidden posts, muted voices, and blocked aliases to see them again." : own ? "Post a thought to The Void under your generated alias." : "Tap Save on any Void post to find it here."}</p><Link className="primary-button" to={controlsEmpty ? "/app/safety" : own ? "/app/void?compose=1" : "/app/void"}>{controlsEmpty ? "Manage controls" : own ? "Post to The Void" : "Explore The Void"}<Icon name="arrow" size={16} /></Link></div>}
  </div>;
}
