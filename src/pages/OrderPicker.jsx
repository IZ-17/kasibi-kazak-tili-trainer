import { ListOrdered, Shuffle, Play } from 'lucide-react';
import { core, useStore } from '../lib/store.js';
import { go } from '../lib/router.js';
import { useStarter } from '../lib/useStarter.jsx';
import { PageHeader, Progress, plural } from '../components/ui.jsx';

function Picker({ title, subtitle, backTo, mode, blockId, progress }) {
  const state = useStore();
  const paused = blockId ? state.sessions[`learn-${blockId}`] : null;
  const [start, dialog] = useStarter();
  const begin = (orderType) => start({ mode, blockId, orderType });
  return (
    <div className="page">
      <PageHeader title={title} backTo={backTo} />
      {subtitle && <p className="muted lead">{subtitle}</p>}
      {progress !== undefined && <Progress value={progress} />}
      {paused && (
        <button className="btn primary wide big-btn fade-up" onClick={() => go(`/quiz/learn-${blockId}`)}>
          <Play size={20} /> Продолжить · вопрос {paused.index + 1} из {paused.order.length}
        </button>
      )}
      <h3 className="section-title">{paused ? 'Или начать заново' : 'Порядок вопросов'}</h3>
      <div className="stack">
        <button className="card row-link fade-up" onClick={() => begin('seq')}>
          <ListOrdered size={24} />
          <div><div className="strong">По порядку</div><div className="muted small">От первого вопроса до последнего</div></div>
        </button>
        <button className="card row-link fade-up" style={{ animationDelay: '60ms' }} onClick={() => begin('random')}>
          <Shuffle size={24} />
          <div><div className="strong">Случайный порядок</div><div className="muted small">Вопросы перемешаны</div></div>
        </button>
      </div>
      {dialog}
    </div>
  );
}

export function BlockPage({ blockId }) {
  const state = useStore();
  const st = core.computeStats(state);
  const b = st.blocks[blockId - 1];
  if (!b) return <div className="page"><PageHeader title="Блок не найден" backTo="/learn" /></div>;
  return <Picker title={`Блок ${blockId}`} subtitle={`${b.total} вопросов · изучено ${b.studied}`} backTo="/learn" mode="learn" blockId={blockId} progress={b.progress} />;
}

export function AllPage() {
  return <Picker title={`Все ${core.allIds.length} ${plural(core.allIds.length, 'вопрос', 'вопроса', 'вопросов')}`} subtitle="Вся база вопросов в одном тесте" backTo="/learn" mode="all" />;
}
