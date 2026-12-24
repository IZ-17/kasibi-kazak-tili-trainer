import { ChevronRight, Layers, SlidersHorizontal, XCircle } from 'lucide-react';
import { core, useStore } from '../lib/store.js';
import { useStarter } from '../lib/useStarter.jsx';
import { Progress, PageHeader, plural } from '../components/ui.jsx';

export default function Learn() {
  const state = useStore();
  const st = core.computeStats(state);
  const mistakes = core.mistakeIds(state).length;
  const [start, dialog] = useStarter();
  return (
    <div className="page">
      <PageHeader title="Обучение" />
      <div className="stack">
        {st.blocks.map((b, i) => {
          const paused = state.sessions[`learn-${b.id}`];
          return (
            <a key={b.id} href={`#/learn/${b.id}`} className="card block fade-up" style={{ animationDelay: i * 40 + 'ms' }}>
              <div className="block-top">
                <div className="block-num">{b.id}</div>
                <div className="block-title">
                  <div className="strong">Блок {b.id}</div>
                  <div className="muted small">{b.total} вопросов{paused ? ` · вопрос ${paused.index + 1} из ${paused.order.length}` : ''}</div>
                </div>
                <div className="block-pct">{b.progress}%</div>
                <ChevronRight size={20} className="muted" />
              </div>
              <Progress value={b.progress} />
            </a>
          );
        })}
      </div>

      <h3 className="section-title">Дополнительные режимы</h3>
      <div className="stack">
        <a href="#/all" className="card row-link"><Layers size={22} /><div><div className="strong">Все {core.allIds.length} {plural(core.allIds.length, 'вопрос', 'вопроса', 'вопросов')}</div><div className="muted small">Пройти всю базу</div></div><ChevronRight size={20} className="muted" /></a>
        <a href="#/custom" className="card row-link"><SlidersHorizontal size={22} /><div><div className="strong">Свой тест</div><div className="muted small">Сами выберите количество вопросов</div></div><ChevronRight size={20} className="muted" /></a>
        <button className="card row-link" disabled={!mistakes} onClick={() => start({ mode: 'mistakes' })}>
          <XCircle size={22} />
          <div><div className="strong">Повторение ошибок</div><div className="muted small">{mistakes ? `${mistakes} ${plural(mistakes, 'вопрос', 'вопроса', 'вопросов')} с неверным последним ответом` : 'Пока нет ошибок'}</div></div>
          <ChevronRight size={20} className="muted" />
        </button>
      </div>
      {dialog}
    </div>
  );
}
