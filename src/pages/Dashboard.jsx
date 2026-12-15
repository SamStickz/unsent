import { useTranslate } from "../lib/LangContext";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import "../styles/letters.css";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import NewEntry from "../entries/NewEntry";
import { useLang } from "../lib/LangContext";

export default function Dashboard() {
  const tr = useTranslate();
  const [streak, setStreak] = useState(0);
  const { t } = useLang();


  useEffect(() => {
    const calcStreak = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;
      const { data, error } = await supabase
        .from("entries")
        .select("created_at")
        .eq("user_id", session.user.id)
        .eq("is_reply", false)
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) return;

      const days = [
        ...new Set(
          data.map((e) => new Date(e.created_at).toLocaleDateString("en-CA")),
        ),
      ].sort((a, b) => b.localeCompare(a));

      const today = new Date().toLocaleDateString("en-CA");
      const yesterday = new Date(Date.now() - 86400000).toLocaleDateString(
        "en-CA",
      );
      if (days[0] !== today && days[0] !== yesterday) return;

      let count = 1;
      for (let i = 1; i < days.length; i++) {
        const prev = new Date(days[i - 1]);
        const curr = new Date(days[i]);
        const diff = (prev - curr) / 86400000;
        if (diff === 1) count++;
        else break;
      }
      if (count >= 2) setStreak(count);
    };
    calcStreak();
  }, []);

  const streakText = (n) => {
    if (n === 2) return t.streak_2;
    if (n === 3) return t.streak_3;
    if (n >= 7) return t.streak_n(n);
    return t.streak_default(n);
  };

  return (
    <>



      <div className="dashboard">

        <header className="letters-heading"><span className="eyebrow">{tr("JUST FOR YOU")}</span><h1>{tr("Letters")}</h1><p>{tr("Say everything. Send nothing.")}</p><div className="letters-privacy"><Icon name="lock" size={15} />{tr(" Private writing · Only you can read this")}</div><Link to="/app/entries" className="quiet-link">{tr("Open Keep ")}<Icon name="arrow" size={14} /></Link></header>
        {streak >= 2 && (
          <p className="dashboard-streak">
            <span className="dashboard-streak-dot" />
            {streakText(streak)}
          </p>
        )}
        <NewEntry />
      </div>
    </>
  );
}
