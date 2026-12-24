import { useStore } from '../lib/store.js';
import { PageHeader } from '../components/ui.jsx';
import HistoryList from '../components/HistoryList.jsx';

export default function HistoryPage() {
  const state = useStore();
  return (
    <div className="page">
      <PageHeader title="Мои результаты" />
      {state.history.length ? <HistoryList items={state.history} /> : <p className="muted lead">Завершённых попыток пока нет. Пройдите тест — результат появится здесь.</p>}
    </div>
  );
}
