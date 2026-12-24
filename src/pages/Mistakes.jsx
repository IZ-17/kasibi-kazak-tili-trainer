import { Star, RotateCcw } from 'lucide-react';
import { core, useStore, QMAP } from '../lib/store.js';
import { useStarter } from '../lib/useStarter.jsx';
import { PageHeader } from '../components/ui.jsx';
import RichText from '../components/RichText.jsx';
import QuestionBody from '../components/QuestionBody.jsx';

export default function Mistakes() {
  const state = useStore();
  const ids = core.mistakeIds(state);
  const [start, dialog] = useStarter();
  const repeat = (id) => start({ mode: 'mistakes', ids: [id], single: true });
  return (
    <div className="page">
      <PageHeader title="Мои ошибки" backTo="/" right={ids.length ? <span className="badge static">{ids.length}</span> : null} />
      {!ids.length && <p className="muted lead">Ошибок нет. Здесь появятся вопросы, на которые последний ответ был неправильным; после верного ответа вопрос исчезнет из списка.</p>}
      <div className="stack">
        {ids.map((id) => {
          const q = QMAP.get(id);
          const right = q.answers.find((a) => a.id === q.correctAnswerId);
          const fav = state.favorites.includes(id);
          return (
            <article key={id} className="card review-card fade-up">
              <QuestionBody q={q} className="q-text sm" />
              <div className="ans-box correct"><span className="ans-label">Правильный ответ</span><RichText text={right.text} /></div>
              <div className="card-actions">
                <button className="btn secondary" onClick={() => repeat(id)}><RotateCcw size={18} /> Повторить</button>
                <button className={'icon-btn round' + (fav ? ' fav' : '')} aria-label={fav ? 'Убрать из избранного' : 'В избранное'} onClick={() => core.toggleFavorite(id)}>
                  <Star size={22} fill={fav ? 'currentColor' : 'none'} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {dialog}
    </div>
  );
}
