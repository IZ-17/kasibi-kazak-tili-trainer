import { core, useStore } from '../lib/store.js';
import { EXAM_SIZE } from '../lib/core.js';
import { plural } from '../components/ui.jsx';
import { useStarter } from '../lib/useStarter.jsx';
import { go } from '../lib/router.js';
import { ClipboardCheck } from 'lucide-react';

export default function Exam() {
  const state = useStore();
  const active = state.sessions.active;
  const exam = active && active.mode === 'exam' ? active : null;
  const [startTest, dialog] = useStarter();
  const examSize = Math.min(EXAM_SIZE, core.allIds.length);
  const start = () => startTest({ mode: 'exam' });
  return (
    <div className="page center-page">
      <div className="exam-start fade-up">
        <div className="mode-icon xl"><ClipboardCheck size={40} /></div>
        <h1>Имитация экзамена</h1>
        <p className="muted exam-sub">{examSize} {plural(examSize, 'случайный вопрос', 'случайных вопроса', 'случайных вопросов')} из {core.allIds.length}</p>
        {exam && (
          <button className="btn primary wide big-btn" onClick={() => go('/quiz/active')}>
            Продолжить экзамен · {exam.index + 1} из {exam.order.length}
          </button>
        )}
        <button className={'btn wide big-btn ' + (exam ? 'ghost' : 'primary')} onClick={start}>
          {exam ? 'Начать новый экзамен' : 'Начать экзамен'}
        </button>
      </div>
      {dialog}
    </div>
  );
}
