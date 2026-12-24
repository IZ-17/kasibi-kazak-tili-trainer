import { Home, BookOpen, ClipboardCheck, BarChart3, History } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Главная', Icon: Home, match: (p) => p === '/' },
  { to: '/learn', label: 'Обучение', Icon: BookOpen, match: (p) => p.startsWith('/learn') || p === '/all' || p === '/custom' },
  { to: '/exam', label: 'Экзамен', Icon: ClipboardCheck, match: (p) => p === '/exam' },
  { to: '/stats', label: 'Статистика', Icon: BarChart3, match: (p) => p === '/stats' },
  { to: '/history', label: 'Мои результаты', Icon: History, match: (p) => p === '/history' || p.startsWith('/attempt') },
];

/** Только иконки; подписи — для скринридеров (aria-label). Активный раздел — фиолетовый, с заливкой. */
export default function BottomNav({ path }) {
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      <div className="bottom-nav-inner">
        {ITEMS.map(({ to, label, Icon, match }) => {
          const active = match(path);
          return (
            <a key={to} href={'#' + to} className={'nav-item' + (active ? ' active' : '')} aria-label={label} aria-current={active ? 'page' : undefined}>
              <Icon size={26} strokeWidth={active ? 2.4 : 1.8} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.22 : 0} />
            </a>
          );
        })}
      </div>
    </nav>
  );
}
