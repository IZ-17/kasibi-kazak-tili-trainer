import { useState } from 'react';
import { core } from './store.js';
import { go } from './router.js';
import { Confirm } from '../components/ui.jsx';

/** Запуск теста. Если он заменит незавершённый тест с ответами — сначала спрашивает подтверждение.
 *  Использование: const [start, dialog] = useStarter(); ... start(config) ... {dialog} */
export function useStarter() {
  const [pending, setPending] = useState(null);
  const run = (config) => {
    const key = core.startSession(config);
    if (key) go('/quiz/' + key);
  };
  const start = (config) => {
    const c = core.conflictFor(config);
    if (c) setPending({ config, c });
    else run(config);
  };
  const dialog = pending ? (
    <Confirm
      title="Заменить незавершённый тест?"
      text={`«${pending.c.label}»: отвечено ${pending.c.answered} из ${pending.c.total}. ${
        pending.c.mode === 'exam'
          ? 'Ответы экзамена не попадут в статистику.'
          : 'Ответы уже учтены в статистике, но место в тесте будет потеряно.'
      }`}
      confirmText="Начать новый"
      danger
      onCancel={() => setPending(null)}
      onConfirm={() => { const cfg = pending.config; setPending(null); run(cfg); }}
    />
  ) : null;
  return [start, dialog];
}
