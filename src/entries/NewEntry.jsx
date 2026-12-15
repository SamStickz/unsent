import { useLang, useTranslate } from "../lib/LangContext";
import { useDraftField } from "../lib/drafts";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

import { t as translations } from "../lib/lang";



export default function NewEntry() {
  const tr = useTranslate();
  const { t, lang } = useLang();
  const [searchParams] = useSearchParams();
  const writingPrompt = searchParams.get("prompt");
  const [content, setContent, draftStatus] = useDraftField("letter.content", "");
  const [recipient, setRecipient] = useDraftField("letter.recipient", "");
  const [mood, setMood] = useDraftField("letter.mood", null);
  const [sealed, setSealed] = useDraftField("letter.sealed", false);
  const [unlockAt, setUnlockAt] = useDraftField("letter.unlockAt", "");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [user, setUser] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [acknowledgement, setAcknowledgement] = useState(null);
  const [ackVisible, setAckVisible] = useState(false);
  const [toSelf, setToSelf] = useDraftField("letter.toSelf", false);
  const [selfMode, setSelfMode] = useDraftField("letter.selfMode", null);
  const [selfAge, setSelfAge] = useDraftField("letter.selfAge", "");




  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) setUser(session.user);
    };
    getUser();
  }, []);

  const getEffectiveRecipient = () => {
    if (!toSelf) return recipient.trim() || null;
    if (selfMode === "then") return selfAge ? `me at ${selfAge}` : t.me_then;
    if (selfMode === "later") return t.me_later;
    return "myself";
  };

  const handleSave = async () => {
    if (!content.trim() || !user || saving) return;
    if (sealed && !unlockAt) return;



    setSaving(true);
    setSaveError("");
    try {
    const { error } = await supabase.from("entries").insert({
      content,
      recipient: getEffectiveRecipient(),
      mood: mood || null,
      unlock_at: sealed ? new Date(unlockAt).toISOString() : null,
      user_id: user.id,
    });

    if (error) throw error;
    if (!error) {

      setContent("");
      setRecipient("");
      setMood(null);
      setSealed(false);
      setUnlockAt("");
      setSelfAge("");
      setToSelf(false);
      setSelfMode(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);

      if (!sealed) {
        const line = "Your words have a place here.";
        if (line) {
          setAcknowledgement(line);
          setAckVisible(true);
          setTimeout(() => setAckVisible(false), 5000);
          setTimeout(() => setAcknowledgement(null), 5800);
        }
      }
    }
    } catch {
      setSaveError("Couldn’t save your letter. Your words are still here. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <>


      <div className="entry-root">
        <div className="letter-editor-heading"><span className="eyebrow">{tr("A LETTER YOU DON’T HAVE TO SEND")}</span><p>{tr("Who is on your mind?")}</p></div>

        <div className="to-toggle">
          <button
            className={`to-toggle-btn ${!toSelf ? "active" : ""}`}
            aria-pressed={!toSelf}
            onClick={() => {
              setToSelf(false);
              setSelfMode(null);
            }}
          >{tr("to someone")}</button>
          <button
            className={`to-toggle-btn ${toSelf ? "active" : ""}`}
            aria-pressed={toSelf}
            onClick={() => setToSelf(true)}
          >{tr("to myself")}</button>
        </div>

        {!toSelf && (
          <div
            className={`recipient-group ${focusedField === "recipient" ? "is-focused" : ""}`}
          >
            <label className="recipient-label" htmlFor="letter-recipient">{tr("For (optional)")}</label>
            <input
              type="text"
              className="recipient-input"
              id="letter-recipient"
              placeholder={t.recipient_placeholder}
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              onFocus={() => setFocusedField("recipient")}
              onBlur={() => setFocusedField(null)}
            />
            <div className="recipient-line" />
          </div>
        )}

        {toSelf && (
          <div className="self-mode-group">
            <span className="self-mode-label">{tr("which version?")}</span>
            <div className="self-mode-options">
              <button
                className={`self-mode-btn ${selfMode === "then" ? "active" : ""}`}
                aria-pressed={selfMode === "then"}
                onClick={() => setSelfMode("then")}
              >{tr("me then")}</button>
              <button
                className={`self-mode-btn ${selfMode === "later" ? "active" : ""}`}
                aria-pressed={selfMode === "later"}
                onClick={() => setSelfMode("later")}
              >{tr("me later")}</button>
            </div>
            {selfMode === "then" && (
              <div className="self-age-group">
                <input
                  type="text"
                  className="self-age-input"
                  aria-label={tr("Your age or year for this letter")}
                  placeholder={tr("at what age or year?")}
                  value={selfAge}
                  onChange={(e) => setSelfAge(e.target.value)}
                />
              </div>
            )}
          </div>
        )}

        {writingPrompt && <div className="writing-prompt-banner"><span>{tr("A PLACE TO START")}</span><p>{writingPrompt}</p><small>{tr("This is just a prompt. Your own words stay yours.")}</small></div>}
        <textarea
          className="entry-textarea"
          aria-label={tr("Your private letter")}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onFocus={() => setFocusedField("content")}
          onBlur={() => setFocusedField(null)}
          placeholder={
            toSelf && selfMode === "then"
              ? tr("what would you tell that version of you…")
              : toSelf && selfMode === "later"
                ? tr("what do you want your future self to know…")
                : tr("say what's on your mind…")
          }
        />

        <span className="mood-label">{tr("how this feels")}</span>
        <div className="mood-tags">
          {translations.en.moods.map((m) => (
            <button
              key={m}
              className={`mood-tag ${mood === m ? "selected" : ""}`}
              aria-pressed={mood === m}
              onClick={() => setMood(mood === m ? null : m)}
            >
              {tr(m)}
            </button>
          ))}
        </div>

        <div className="capsule-row">
          <div className="capsule-label-group">
            <span className="capsule-label">{tr("seal as time capsule")}</span>
            <span className="capsule-sublabel">{tr("Open this letter on a date you choose.")}</span>
          </div>
          <label className="capsule-toggle" aria-label={tr("Seal as a time capsule")}>
            <input
              type="checkbox"
              aria-label={tr("Seal as a time capsule")}
              checked={sealed}
              onChange={(e) => {

                setSealed(e.target.checked);
              }}
            />
            <div className="capsule-toggle-track" />
            <div className="capsule-toggle-thumb" />
          </label>
        </div>

        {sealed && (
          <div className="capsule-date-group">
            <label className="capsule-date-label" htmlFor="letter-unlock-date">{tr("Open on")}</label>
            <input
              type="date"
              className="capsule-date-input"
              id="letter-unlock-date"
              min={minDate}
              value={unlockAt}
              onChange={(e) => setUnlockAt(e.target.value)}
            />
            {unlockAt && (
              <p className="capsule-date-hint">{tr("this will stay sealed until")}{" "}
                {new Date(unlockAt).toLocaleDateString(lang || "en", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        )}

        {saveError && <p role="alert" className="letter-save-error">{tr(saveError)}</p>}
        <p className="draft-note">{content.trim() ? (draftStatus === "memory" ? tr("Draft kept in memory. Browser storage is unavailable; refreshing may lose these words.") : tr("Draft saved in this browser tab. It will be here after a refresh.")) : tr("Unfinished words are saved in this browser tab. They are not synced across devices.")}{tr(" Signing out clears your drafts.")}</p>
        <div className="entry-footer">
          <span className="entry-char-count">
            {content.length > 0 ? tr("{count} characters", { count: content.length }) : ""}
          </span>
          <div className="entry-actions">
            {saved && (
              <span className="entry-saved" role="status">{tr("Saved in Keep")}</span>
            )}
            <button
              className="entry-save-btn"
              onClick={handleSave}
              disabled={!content.trim() || !user || saving || (sealed && !unlockAt)}
            >
              {saving ? tr("Saving…") : sealed ? tr("Seal privately") : tr("Save privately")}
            </button>
          </div>
        </div>

        {acknowledgement && (
          <p className={`entry-ack ${ackVisible ? "visible" : "hidden"}`}>
            {tr(acknowledgement)}
          </p>
        )}
      </div>


    </>
  );
}
