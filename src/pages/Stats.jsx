import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { core, useStore } from '../lib/store.js';
import { PageHeader, Progress, Confirm } from '../components/ui.jsx';
import HistoryList from '../components/HistoryList.jsx';

const pct = (v) => (v === null || v === undefined ? '—' : v + '%');

export default function Stats() {
  const state = useStore();
  const st = core.computeStats(state);
  const [askReset, setAskReset] = useState(false);
  const metrics = [
    { v: pct(st.accuracy), l: 'Правильных ответов' },
    { v: `${st.studied}`, l: 'Изучено уникальных', sub: `из ${st.total}` },
    { v: pct(st.bestExam), l: 'Лучший экзамен' },
    { v: pct(st.lastExam), l: 'Последний экзамен' },
    { v: `${st.examCount}`, l: 'Экзаменов завершено' },
    { v: `${st.wrongNow}`, l: 'Ошибок сейчас', link: '#/mistakes' },
  ];
  const recent = state.history.slice().sort((a, b) => b.ts - a.ts).slice(0, 8);

  return (
    <div className="page">
      <PageHeader title="Статистика" />
      <div className="metrics">
        {metrics.map((m, i) => {
          const Tag = m.link ? 'a' : 'div';
          return (
            <Tag key={m.l} href={m.link} className="card metric fade-up" style={{ animationDelay: i * 40 + 'ms' }}>
              <div className="metric-v">{m.v}{m.sub && <small> {m.sub}</small>}</div>
              <div className="muted small">{m.l}</div>
            </Tag>
          );
        })}
      </div>

      <section className="card fade-up">
        <div className="row-between"><span className="strong">Общий прогресс</span><span className="strong">{st.studied} / {st.total}</span></div>
        <Progress value={st.progress} />
        <p className="muted small note">Процент правильных ответов считается по последнему ответу на каждый изученный вопрос.</p>
      </section>

      <section className="card fade-up">
        <div className="row-between">
          <span className="strong">Самый сложный блок</span>
          <span className="strong">{st.hardest ? `Блок ${st.hardest.id} · ${st.hardest.accuracy}%` : '—'}</span>
        </div>
        {!st.hardest && <p className="muted small note">Появится, когда в каком-либо блоке будет изучено хотя бы 5 вопросов.</p>}
      </section>

      <h3 className="section-title">По блокам</h3>
      <div className="stack">
        {st.blocks.map((b) => (
          <div key={b.id} className="card">
            <div className="row-between">
              <span className="strong">Блок {b.id}</span>
              <span className="strong">{pct(b.accuracy)}</span>
            </div>
            <Progress value={b.accuracy || 0} tone={b.accuracy !== null && b.accuracy < 50 ? 'bad' : 'ok'} />
            <div className="muted small note">Изучено {b.studied} из {b.total} · верно {b.correct} · неверно {b.wrong}</div>
          </div>
        ))}
      </div>

      <div className="row-between section-row">
        <h3 className="section-title nomargin">История результатов</h3>
        {state.history.length > 0 && <a href="#/history" className="link">Все</a>}
      </div>
      {recent.length ? <HistoryList items={recent} /> : <p className="muted">Пока нет завершённых попыток.</p>}

      <button className="btn danger-outline wide" onClick={() => setAskReset(true)}><Trash2 size={18} /> Сбросить статистику</button>
      {askReset && (
        <Confirm title="Сбросить статистику?" confirmText="Сбросить" danger
          text="Будут удалены прогресс, список ошибок, история результатов и незавершённые тесты. Избранное сохранится. Действие нельзя отменить."
          onCancel={() => setAskReset(false)} onConfirm={() => { core.resetStats(); setAskReset(false); }} />
      )}
    </div>
  );
}
