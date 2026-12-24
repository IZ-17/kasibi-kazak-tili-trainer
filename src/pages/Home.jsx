import { BookOpen, ClipboardCheck, BarChart3, History, XCircle, Star, Play } from 'lucide-react';
import { core, useStore, isPersistent } from '../lib/store.js';
import { go } from '../lib/router.js';
import { Progress, Confirm, plural } from '../components/ui.jsx';
import { SITE_NAME } from '../config.js';
import { EXAM_SIZE } from '../lib/core.js';
import { useState } from 'react';

export default function Home() {
  const state = useStore();
  const st = core.computeStats(state);
  const cont = core.learnContinue();
  const active = state.sessions.active;
  const [askDiscard, setAskDiscard] = useState(false);
  const mistakes = core.mistakeIds(state).length;
  const examSize = Math.min(EXAM_SIZE, core.allIds.length);
  const sizes = new Set(core.blocks.map((b) => b.length));
  const blocksInfo = sizes.size === 1
    ? `${core.blockCount} ${plural(core.blockCount, 'блок', 'блока', 'блоков')} по ${core.blocks[0].length} ${plural(core.blocks[0].length, 'вопрос', 'вопроса', 'вопросов')}`
    : `${core.blockCount} ${plural(core.blockCount, 'блок', 'блока', 'блоков')}, ${core.allIds.length} ${plural(core.allIds.length, 'вопрос', 'вопроса', 'вопросов')}`;

  return (
    <div className="page">
      <header className="home-head"><h1>{SITE_NAME}</h1></header>

      <section className="card hero fade-up">
        <div className="hero-row">
          <div>
            <div className="big">{st.accuracy === null ? '—' : st.accuracy + '%'}</div>
            <div className="muted small">правильных ответов</div>
          </div>
          <div className="right">
            <div className="big2">{st.studied}<span> / {st.total}</span></div>
            <div className="muted small">изучено вопросов</div>
          </div>
        </div>
        <Progress value={st.progress} />
        <div className="muted small hero-foot">Общий прогресс подготовки: {st.progress}%</div>
      </section>

      {(!isPersistent() || !core.isSaved()) && (
        <section className="card warn fade-up" role="alert">
          <div className="strong">Прогресс не сохраняется</div>
          <div className="muted small">Браузер запрещает хранение данных (приватный режим или переполнено хранилище). Прогресс пропадёт при закрытии вкладки.</div>
        </section>
      )}

      {active && (
        <section className="card banner fade-up">
          <div>
            <div className="strong">Незавершённый тест</div>
            <div className="muted small">{active.label} · {active.index + 1} из {active.order.length}</div>
          </div>
          <div className="banner-actions">
            <button className="btn small ghost" onClick={() => setAskDiscard(true)}>Сбросить</button>
            <button className="btn small primary" onClick={() => go('/quiz/active')}>Продолжить</button>
          </div>
        </section>
      )}

      <section className="card mode fade-up" style={{ animationDelay: '60ms' }}>
        <div className="mode-icon"><BookOpen size={26} /></div>
        <div className="mode-body">
          <h2>Обучение</h2>
          <p className="muted">{cont.started && cont.info ? cont.info : blocksInfo}</p>
        </div>
        <button className="btn primary wide" onClick={() => go(cont.to)}>
          <Play size={18} /> {cont.started ? 'Продолжить' : 'Начать обучение'}
        </button>
      </section>

      <section className="card mode fade-up" style={{ animationDelay: '120ms' }}>
        <div className="mode-icon"><ClipboardCheck size={26} /></div>
        <div className="mode-body">
          <h2>Экзамен</h2>
          <p className="muted">{examSize} {plural(examSize, 'случайный вопрос', 'случайных вопроса', 'случайных вопросов')}, без подсказок</p>
        </div>
        <button className="btn secondary wide" onClick={() => go('/exam')}>Пройти экзамен</button>
      </section>

      <div className="grid2 fade-up" style={{ animationDelay: '180ms' }}>
        <a className="card tile" href="#/stats"><BarChart3 size={22} /><span>Статистика</span></a>
        <a className="card tile" href="#/history"><History size={22} /><span>Мои результаты</span></a>
        <a className="card tile" href="#/mistakes"><XCircle size={22} /><span>Мои ошибки</span>{mistakes > 0 && <b className="badge">{mistakes}</b>}</a>
        <a className="card tile" href="#/favorites"><Star size={22} /><span>Избранное</span>{state.favorites.length > 0 && <b className="badge">{state.favorites.length}</b>}</a>
      </div>

      {askDiscard && (
        <Confirm title="Сбросить тест?" text="Текущий незавершённый тест будет удалён. Статистика не изменится." confirmText="Сбросить" danger
          onCancel={() => setAskDiscard(false)} onConfirm={() => { core.discardSession('active'); setAskDiscard(false); }} />
      )}
    </div>
  );
}
