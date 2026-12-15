import { useTranslate } from "../lib/LangContext";
import { createWritingExport, downloadWriting, filterLetters, isLetterSealed } from "../lib/keptWriting";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import "../styles/letters.css";
import { Fragment, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import EntryCard from "./EntryCard";
import { useLang } from "../lib/LangContext";
import { useNavigate } from "react-router-dom";

const MOOD_COLORS = {
  "still hurting": "#9a7070",
  "finding peace": "#708a7a",
  "letting go": "#70789a",
  "missing you": "#70789a",
  "finally free": "#8a8070",
  "not yet ready": "#8a7070",
  "grateful now": "#708a70",
  "just numb": "#70707a",
};

export default function EntryList() {
  const tr = useTranslate();
  const [query, setQuery] = useState("");
  const [filterMood, setFilterMood] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [exportMessage, setExportMessage] = useState("");
  const [entries, setEntries] = useState([]);
  const { t, lang } = useLang();
  const [replies, setReplies] = useState({});
  const [onThisDay, setOnThisDay] = useState(null);
  const [anniversary, setAnniversary] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [anniversaryDismissed, setAnniversaryDismissed] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) setUser(session.user);
    };
    getUser();
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const fetchEntries = async () => {
      try {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) throw error;
      if (data) {
        const topLevel = data.filter((e) => !e.is_reply);
        const replyEntries = data.filter((e) => e.is_reply);
        const replyMap = {};
        replyEntries.forEach((r) => {
          if (!replyMap[r.parent_id]) replyMap[r.parent_id] = [];
          replyMap[r.parent_id].push(r);
        });
        setEntries(topLevel);
        setReplies(replyMap);
        const today = new Date();
        const match = topLevel.filter(entry => !isLetterSealed(entry)).find((e) => {
          const d = new Date(e.created_at);
          return (
            d.getMonth() === today.getMonth() &&
            d.getDate() === today.getDate() &&
            d.getFullYear() < today.getFullYear()
          );
        });
        if (match) setOnThisDay(match);
        const anniv = topLevel.filter(entry => !isLetterSealed(entry)).find((e) => {
          const d = new Date(e.created_at);
          const yearDiff = today.getFullYear() - d.getFullYear();
          return (
            yearDiff > 0 &&
            d.getMonth() === today.getMonth() &&
            d.getDate() === today.getDate()
          );
        });
        if (anniv) setAnniversary(anniv);
      }
      } catch { if (active) setLoadError("Couldn’t load your letters. Please try again."); }
      finally { if (active) setLoading(false); }
    };
    fetchEntries();
    return () => { active = false; };
  }, [user, attempt]);

  const handleDelete = (id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (onThisDay?.id === id) setOnThisDay(null);
    if (anniversary?.id === id) setAnniversary(null);
  };

  const handleReply = (newReply) => {
    setReplies((prev) => ({
      ...prev,
      [newReply.parent_id]: [...(prev[newReply.parent_id] || []), newReply],
    }));
  };

  const filteredEntries = filterLetters(entries, { query, mood: filterMood, status: filterStatus, sort });
  const readableCount = filteredEntries.filter(entry => !isLetterSealed(entry)).length;
  const clearFilters = () => { setQuery(""); setFilterMood("all"); setFilterStatus("all"); setSort("newest"); };
  const exportLetters = format => {
    try { downloadWriting(createWritingExport(filteredEntries, replies, format)); setExportMessage("Your download is ready."); }
    catch { setExportMessage("Couldn’t prepare the download. Try again."); }
  };

  const yearsAgo = (ts) => {
    const diff = new Date().getFullYear() - new Date(ts).getFullYear();
    return diff === 1 ? t.one_year_ago : t.years_ago(diff);
  };

  const moodFrequency = entries.reduce((acc, e) => {
    if (e.mood) acc[e.mood] = (acc[e.mood] || 0) + 1;
    return acc;
  }, {});
  const moodEntries = Object.entries(moodFrequency).sort((a, b) => b[1] - a[1]);
  const maxCount = moodEntries[0]?.[1] || 1;

  const moodTimeline = (() => {
    const byMonth = {};
    entries.forEach((e) => {
      if (!e.mood) return;
      const d = new Date(e.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!byMonth[key]) byMonth[key] = {};
      byMonth[key][e.mood] = (byMonth[key][e.mood] || 0) + 1;
    });
    return Object.entries(byMonth)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, moods]) => {
        const dominant = Object.entries(moods).sort(
          (a, b) => b[1] - a[1],
        )[0][0];
        const label = new Date(month + "-01").toLocaleDateString(lang || "en", {
          month: "short",
          year: "2-digit",
        });
        return { month, dominant, label, moods };
      });
  })();

  return (
    <>


      <div className="list-root">
        <div className="list-header">
          <span className="eyebrow">{tr("YOUR PRIVATE COLLECTION")}</span><h1 className="list-title">{tr("Keep for Future")}</h1>
          <div className="list-divider" />
          <p className="list-subtitle">{tr("Letters you saved for yourself. A place to return, whenever you’re ready.")}</p>
        <div className="keep-header-actions"><span className="letters-privacy"><Icon name="lock" size={15} />{tr(" Only you can read your letters")}</span><Link className="primary-button" to="/app"><Icon name="plus" size={16} />{tr(" New letter")}</Link></div></div>

        <section className="keep-tools" aria-label={tr("Find your letters")}>
          <label className="keep-search" htmlFor="keep-search"><Icon name="search" size={18} /><span className="sr-only">{tr("Search your letters")}</span><input id="keep-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={tr("Search words or a recipient…")} /></label>
          <div className="keep-filter-row"><label htmlFor="keep-feeling">{tr("Feeling")}<select id="keep-feeling" value={filterMood} onChange={event => setFilterMood(event.target.value)}><option value="all">{tr("All feelings")}</option>{[...new Set(entries.map(entry => entry.mood).filter(Boolean))].sort().map(mood => <option key={mood} value={mood}>{tr(mood)}</option>)}</select></label><label htmlFor="keep-status">{tr("Letter type")}<select id="keep-status" value={filterStatus} onChange={event => setFilterStatus(event.target.value)}><option value="all">{tr("All letters")}</option><option value="readable">{tr("Ready to read")}</option><option value="sealed">{tr("Sealed capsules")}</option></select></label><label htmlFor="keep-sort">{tr("Order")}<select id="keep-sort" value={sort} onChange={event => setSort(event.target.value)}><option value="newest">{tr("Newest first")}</option><option value="oldest">{tr("Oldest first")}</option></select></label></div>
          <div className="keep-tools-footer"><button className="quiet-link" onClick={clearFilters} disabled={!query && filterMood === "all" && filterStatus === "all" && sort === "newest"}>{tr("Clear filters")}</button><details className="keep-export"><summary>{tr("Export results")}</summary><div><p>{tr("Download ")}{readableCount}{tr(" readable ")}{readableCount === 1 ? tr("letter") : tr("letters")}{tr(" and their reflections. Sealed letters are excluded.")}</p><button disabled={loading || !!loadError || !readableCount} onClick={() => exportLetters("txt")}>{tr("Plain text (.txt)")}</button><button disabled={loading || !!loadError || !readableCount} onClick={() => exportLetters("json")}>JSON (.json)</button></div></details></div>
          {exportMessage && <p className="keep-export-message" role="status">{exportMessage}</p>}
        </section>

        {!loading && moodEntries.length > 0 && (
          <div className="mood-map">
            <span className="mood-map-label">{tr("how you've been feeling")}</span>
            <div className="mood-map-tags">
              {moodEntries.map(([m, count]) => {
                const scale = 0.78 + (count / maxCount) * 0.6;


                return (
                  <span
                    key={m}
                    className="mood-map-tag"
                    style={{ fontSize: `${scale}rem`, color: "var(--ink)" }}
                    title={`${count} ${count === 1 ? "time" : "times"}`}
                  >
                    {m}
                  </span>
                );
              })}
            </div>
            {moodTimeline.length > 1 && (
              <div className="mood-timeline">
                <div className="mood-timeline-inner">
                  {moodTimeline.map((point, i) => (
                    <Fragment key={point.month}>
                      <div className="mood-timeline-col">
                        <div
                          className="mood-timeline-dot"
                          role="img"
                          aria-label={`${point.label}: ${point.dominant}`}
                          style={{
                            background:
                              MOOD_COLORS[point.dominant] || "#6a6f7a",
                          }}
                          title={`${point.label} — ${point.dominant}`}
                        />
                        <span className="mood-timeline-month">
                          {point.label}
                        </span>
                      </div>
                      {i < moodTimeline.length - 1 && (
                        <div key={`line-${i}`} className="mood-timeline-line" />
                      )}
                    </Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {anniversary && !anniversaryDismissed && (
          <div className="anniversary-banner">
            <span className="anniversary-label">{tr("an anniversary")}</span>
            <span className="anniversary-years">
              {t.anniversary_text(yearsAgo(anniversary.created_at))}
            </span>
            <p className="anniversary-content">{anniversary.content}</p>
            <button
              className="anniversary-dismiss"
              onClick={() => setAnniversaryDismissed(true)}
            >
              {t.close}
            </button>
          </div>
        )}

        {onThisDay && !dismissed && onThisDay.id !== anniversary?.id && (
          <div className="on-this-day">
            <span className="on-this-day-label">{tr("on this day")}</span>
            <span className="on-this-day-ago">
              {t.on_this_day_ago(yearsAgo(onThisDay.created_at))}
            </span>
            <p className="on-this-day-content">{onThisDay.content}</p>
            {onThisDay.recipient && (
              <p className="on-this-day-recipient">{tr("for ")}{onThisDay.recipient}</p>
            )}
            <button
              className="on-this-day-dismiss"
              onClick={() => setDismissed(true)}
            >
              {t.close}
            </button>
          </div>
        )}

        {loadError ? <div className="list-empty"><p role="alert">{tr(loadError)}</p><button className="primary-button" onClick={() => { setLoading(true); setLoadError(""); setAttempt(value => value + 1); }}>{tr("Try again")}</button></div> : loading ? (
          <p className="list-loading" role="status">{tr("gathering your words…")}</p>
        ) : entries.length === 0 ? (
          <div className="list-empty">
            <div className="list-empty-line" />
            <p className="list-empty-title">{tr("Your words will have a home here.")}</p>
            <p className="list-empty-sub">
              {t.words_waiting}
              <br />
              {t.whenever_ready}
            </p>
            <button className="list-empty-btn" onClick={() => navigate("/app")}>{tr("Write your first letter")}</button>
          </div>
        ) : (
          <>
            <p className="list-count" role="status">
              {filteredEntries.length}{tr(" of ")}{entries.length}{tr(" letters")}</p>
            {!filteredEntries.length && <div className="list-empty"><h2>{tr("No letters found.")}</h2><p>{tr("Try another word or feeling. Sealed letter text stays out of search until it opens.")}</p><button className="quiet-link" onClick={clearFilters}>{tr("Clear filters")}</button></div>}
            {filteredEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onDelete={handleDelete}
                onReply={handleReply}
                replies={replies[entry.id] || []}
              />
            ))}
          </>
        )}
      </div>
    </>
  );
}
