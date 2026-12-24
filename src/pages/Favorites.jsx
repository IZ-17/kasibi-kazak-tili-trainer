import { Star, Trash2, Play } from 'lucide-react';
import { core, useStore, QMAP } from '../lib/store.js';
import { useStarter } from '../lib/useStarter.jsx';
import { PageHeader } from '../components/ui.jsx';
import RichText from '../components/RichText.jsx';
import QuestionBody from '../components/QuestionBody.jsx';

export default function Favorites() {
  const state = useStore();
  const ids = state.favorites.filter((id) => QMAP.has(id));
  const [start, dialog] = useStarter();
  return (
    <div className="page">
      <PageHeader title="Избранное" backTo="/" right={ids.length ? <span className="badge static">{ids.length}</span> : null} />
      {ids.length > 0 && (
        <button className="btn primary wide big-btn" onClick={() => start({ mode: 'favorites' })}>
          <Play size={20} /> Пройти избранные
        </button>
      )}
      {!ids.length && (
        <p className="muted lead">В избранном пока пусто. Нажмите <Star size={16} style={{ verticalAlign: '-3px' }} /> на вопросе во время теста или в списке ошибок.</p>
      )}
      <div className="stack list-gap">
        {ids.map((id) => {
          const q = QMAP.get(id);
          const right = q.answers.find((a) => a.id === q.correctAnswerId);
          return (
            <article key={id} className="card review-card fade-up">
              <QuestionBody q={q} className="q-text sm" />
              <div className="ans-box correct"><span className="ans-label">Правильный ответ</span><RichText text={right.text} /></div>
              <div className="card-actions">
                <button className="btn danger-outline" onClick={() => core.toggleFavorite(id)}><Trash2 size={18} /> Удалить</button>
              </div>
            </article>
          );
        })}
      </div>
      {dialog}
    </div>
  );
}
