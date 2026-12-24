import { core, useStore } from '../lib/store.js';
import { go } from '../lib/router.js';
import { useStarter } from '../lib/useStarter.jsx';
import { PageHeader, fmtDate, fmtTime } from '../components/ui.jsx';

export default function Result({ attemptId }) {
  const state = useStore();
  const [start, dialog] = useStarter();
  const attempt = attemptId ? state.history.find((h) => h.id === attemptId) : state.lastResult;
  if (!attempt) {
    return (
      <div className="page center-page">
        <div className="exam-start">
          <h2>Результат не найден</h2>
          <button className="btn primary wide" onClick={() => go('/', true)}>На главную</button>
        </div>
      </div>
    );
  }
  const wrong = attempt.total - attempt.correct;
  const stillWrong = core.attemptWrongIds(attempt).filter((id) => state.answers[id] && state.answers[id].last === false);
  const rid = attemptId || 'last';
  const again = () => start(attempt.config);
  const repeatMistakes = () => start({ mode: 'mistakes', ids: stillWrong });

  return (
    <div className="page">
      {attemptId && <PageHeader title="Результат" backTo="/history" />}
      <section className="result fade-up">
        <div className="muted">{attempt.label} · {fmtDate(attempt.ts)} {fmtTime(attempt.ts)}</div>
        <div className="result-pct">{attempt.percent}%</div>
        <div className="result-counts">
          <div className="card count ok"><b>{attempt.correct}</b><span>правильных</span></div>
          <div className="card count bad"><b>{wrong}</b><span>неправильных</span></div>
        </div>
      </section>
      <div className="stack result-actions">
        <button className="btn secondary wide big-btn" disabled={!wrong} onClick={() => go('/review/' + rid)}>Посмотреть ошибки</button>
        <button className="btn secondary wide big-btn" disabled={!stillWrong.length} onClick={repeatMistakes}>Повторить ошибки</button>
        <button className="btn primary wide big-btn" onClick={again}>Пройти ещё раз</button>
        <button className="btn ghost wide big-btn" onClick={() => go('/', true)}>На главную</button>
      </div>
      {dialog}
    </div>
  );
}
