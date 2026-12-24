import { useState } from 'react';
import { useStore, QMAP } from '../lib/store.js';
import { core } from '../lib/store.js';
import { PageHeader } from '../components/ui.jsx';
import RichText from '../components/RichText.jsx';
import QuestionBody from '../components/QuestionBody.jsx';

export default function Review({ attemptId }) {
  const state = useStore();
  const attempt = attemptId === 'last' ? state.lastResult : state.history.find((h) => h.id === attemptId);
  const [tab, setTab] = useState('wrong');
  const back = attemptId === 'last' ? '/result' : `/attempt/${attemptId}`;
  if (!attempt) return <div className="page"><PageHeader title="Не найдено" backTo="/" /></div>;

  const rows = attempt.items
    .map(([qid, letter], i) => ({ n: i + 1, q: QMAP.get(qid), letter, ok: core.isCorrectLetter(qid, letter) }))
    .filter((r) => tab === 'all' || !r.ok);

  return (
    <div className="page">
      <PageHeader title="Разбор ответов" backTo={back} />
      <div className="tabs">
        <button className={'tab' + (tab === 'wrong' ? ' active' : '')} onClick={() => setTab('wrong')}>Ошибки · {attempt.total - attempt.correct}</button>
        <button className={'tab' + (tab === 'all' ? ' active' : '')} onClick={() => setTab('all')}>Все · {attempt.total}</button>
      </div>
      {!rows.length && <p className="muted lead">Ошибок нет — отличный результат!</p>}
      <div className="stack">
        {rows.map((r) => {
          const mine = r.q.answers.find((a) => a.id === `q${r.q.id}-${r.letter}`);
          const right = r.q.answers.find((a) => a.id === r.q.correctAnswerId);
          return (
            <article key={r.n} className="card review-card">
              <div className="muted small">Вопрос {r.n}</div>
              <QuestionBody q={r.q} className="q-text sm" />
              {!r.ok && mine && <div className="ans-box wrong"><span className="ans-label">Ваш ответ</span><RichText text={mine.text} /></div>}
              <div className="ans-box correct"><span className="ans-label">Правильный ответ</span><RichText text={right.text} /></div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
