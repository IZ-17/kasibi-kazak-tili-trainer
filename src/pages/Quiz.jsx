import { useEffect } from 'react';
import { X, Star, Check } from 'lucide-react';
import { core, useStore, QMAP } from '../lib/store.js';
import { go } from '../lib/router.js';
import { Progress } from '../components/ui.jsx';
import RichText from '../components/RichText.jsx';
import QuestionBody from '../components/QuestionBody.jsx';

export default function Quiz({ sessionKey }) {
  const state = useStore();
  const s = state.sessions[sessionKey];
  const isExam = !!s && s.mode === 'exam';
  const qid = s ? s.order[s.index] : null;
  const answered = !!(s && s.chosen[qid]);

  // Экзамен: после выбора ответа — автоматический переход к следующему вопросу (правильность не показывается)
  useEffect(() => {
    if (!isExam || !answered) return undefined;
    const t = setTimeout(() => {
      const done = core.nextQuestion(sessionKey);
      if (done) go('/result', true);
    }, 220);
    return () => clearTimeout(t);
  }, [isExam, answered, sessionKey, s && s.index]);

  if (!s) {
    return (
      <div className="page center-page">
        <div className="exam-start">
          <h2>Тест не найден</h2>
          <p className="muted">Он уже завершён или был сброшен.</p>
          <button className="btn primary wide" onClick={() => go('/', true)}>На главную</button>
        </div>
      </div>
    );
  }

  const q = QMAP.get(qid);
  const total = s.order.length;
  const chosen = s.chosen[qid];
  const answeredCount = Object.keys(s.chosen).length;
  const pct = Math.round((answeredCount / total) * 100);
  const isFav = state.favorites.includes(qid);
  const last = s.index + 1 === total;

  const exit = () => go(s.mode === 'learn' ? '/learn' : '/', true); // прогресс сохранён автоматически
  const next = () => {
    const done = core.nextQuestion(sessionKey);
    if (done) go('/result', true);
  };

  return (
    <div className={'quiz' + (isExam ? ' exam' : '')}>
      <header className="quiz-top">
        <button className="icon-btn" aria-label="Выйти" onClick={exit}><X size={24} /></button>
        <div className="quiz-title">{s.label}</div>
        {!isExam ? (
          <button className={'icon-btn' + (isFav ? ' fav' : '')} aria-label={isFav ? 'Убрать из избранного' : 'В избранное'} onClick={() => core.toggleFavorite(qid)}>
            <Star size={22} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        ) : <span className="icon-btn ghost-slot" />}
      </header>

      <div className="quiz-meta">
        <span>{s.index + 1} из {total}</span>
        <span className="muted">{pct}%</span>
      </div>
      <Progress value={pct} />

      <main className="quiz-main" key={qid}>
        <div className="q-enter">
          <QuestionBody q={q} as="h2" />
          <div className="answers">
            {s.shuf[qid].map((aid) => {
              const a = q.answers.find((x) => x.id === aid);
              let cls = 'answer';
              let icon = null;
              if (chosen) {
                if (isExam) { if (aid === chosen) cls += ' picked'; }
                else if (aid === q.correctAnswerId) { cls += ' correct'; icon = <Check size={20} />; }
                else if (aid === chosen) { cls += ' wrong'; icon = <X size={20} />; }
                else cls += ' dim';
              }
              return (
                <button key={aid} className={cls} disabled={!!chosen} onClick={() => core.chooseAnswer(sessionKey, aid)}>
                  <span className="answer-text"><RichText text={a.text} /></span>
                  {icon}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {!isExam && (
        <div className="quiz-bottom">
          <button className="btn primary wide big-btn" disabled={!answered} onClick={next}>
            {last ? 'Завершить' : 'Следующий вопрос'}
          </button>
        </div>
      )}
    </div>
  );
}
