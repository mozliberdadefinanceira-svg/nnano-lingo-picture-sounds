import { Link } from "@tanstack/react-router";
import { Flame, RotateCcw, Target, WalletCards } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { lilasOverviewQuery } from "@/lib/lilas-query";
import { today, useProgress } from "@/lib/progress";

export function DesktopHomePanel() {
  const progress = useProgress();
  const lilas = useQuery(lilasOverviewQuery);
  const completedToday = progress.topicDays?.[today()]?.length ?? 0;
  const dailyGoal = 2;
  const review = Object.values(progress.words).filter(word => word.status === "red").length;
  return (
    <aside className="desktop-home-panel" aria-label="O teu progresso">
      <section className="desktop-panel-card desktop-goal-card">
        <span className="desktop-panel-icon"><Target aria-hidden="true" /></span>
        <p className="desktop-panel-eyebrow">Meta de hoje</p>
        <h2>{Math.min(completedToday, dailyGoal)} de {dailyGoal} temas</h2>
        <div className="desktop-goal-track" role="progressbar" aria-label="Meta diária" aria-valuemin={0} aria-valuemax={dailyGoal} aria-valuenow={Math.min(completedToday, dailyGoal)}>
          <span style={{ width: `${Math.min(100, completedToday / dailyGoal * 100)}%` }} />
        </div>
        <p>{completedToday >= dailyGoal ? "Meta cumprida. Excelente trabalho!" : "Duas aulas curtas fazem o inglês avançar."}</p>
      </section>
      <section className="desktop-panel-card desktop-stat-card">
        <span className="desktop-panel-icon"><Flame aria-hidden="true" /></span>
        <div><p className="desktop-panel-eyebrow">Dias seguidos</p><h2>{progress.streakDays} {progress.streakDays === 1 ? "dia" : "dias"}</h2><p>A tua sequência de aprendizagem.</p></div>
      </section>
      <Link to="/lilas" className="desktop-panel-card desktop-panel-link">
        <span className="desktop-panel-icon"><WalletCards aria-hidden="true" /></span>
        <div><p className="desktop-panel-eyebrow">As tuas Lilas</p><h2>{lilas.data?.balance ?? "—"}</h2><p>Para conversar com o Teacher Nano.</p></div>
      </Link>
      <Link to="/revisao" className="desktop-panel-card desktop-panel-link">
        <span className="desktop-panel-icon"><RotateCcw aria-hidden="true" /></span>
        <div><p className="desktop-panel-eyebrow">Palavras para rever</p><h2>{review}</h2><p>{review ? "Uma revisão curta ajuda a fixar." : "Tudo em dia por aqui."}</p></div>
      </Link>
    </aside>
  );
}
