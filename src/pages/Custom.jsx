import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useStarter } from '../lib/useStarter.jsx';
import { core } from '../lib/store.js';
import { PageHeader } from '../components/ui.jsx';

export default function Custom() {
  const max = core.allIds.length;
  const [n, setN] = useState(20);
  const [start, dialog] = useStarter();
  const set = (v) => setN(Math.max(1, Math.min(max, Math.floor(Number(v)) || 1)));
  return (
    <div className="page">
      <PageHeader title="Свой тест" backTo="/learn" />
      <p className="muted lead">Выберите, сколько случайных вопросов из {max} вы хотите пройти.</p>
      <div className="card stepper fade-up">
        <button className="icon-btn round" aria-label="Меньше" onClick={() => set(n - 1)}><Minus size={22} /></button>
        <input inputMode="numeric" pattern="[0-9]*" aria-label="Количество вопросов" value={n}
          onChange={(e) => setN(e.target.value === '' ? '' : Math.max(0, Math.min(max, Number(e.target.value.replace(/\D/g, '')) || 0)))}
          onBlur={() => set(n)} />
        <button className="icon-btn round" aria-label="Больше" onClick={() => set(n + 1)}><Plus size={22} /></button>
      </div>
      <input className="range" type="range" min="1" max={max} value={n || 1} onChange={(e) => set(e.target.value)} aria-label="Количество вопросов" />
      <div className="chips">
        {[...new Set([10, 20, 30, 50, 100, 200, max].filter((v) => v <= max))].map((v) => (
          <button key={v} className={'chip' + (n === v ? ' active' : '')} onClick={() => set(v)}>{v}</button>
        ))}
      </div>
      <button className="btn primary wide big-btn" disabled={!n} onClick={() => start({ mode: 'custom', count: n })}>
        Начать тест
      </button>
      {dialog}
    </div>
  );
}
