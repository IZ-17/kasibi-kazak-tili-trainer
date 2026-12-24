import { useEffect } from 'react';
import { usePath } from './lib/router.js';
import BottomNav from './components/BottomNav.jsx';
import Home from './pages/Home.jsx';
import Learn from './pages/Learn.jsx';
import { BlockPage, AllPage } from './pages/OrderPicker.jsx';
import Custom from './pages/Custom.jsx';
import Exam from './pages/Exam.jsx';
import Quiz from './pages/Quiz.jsx';
import Result from './pages/Result.jsx';
import Review from './pages/Review.jsx';
import Stats from './pages/Stats.jsx';
import HistoryPage from './pages/History.jsx';
import Mistakes from './pages/Mistakes.jsx';
import Favorites from './pages/Favorites.jsx';

function route(path) {
  const seg = path.split('/').filter(Boolean);
  const [a, b] = seg;
  switch (a) {
    case undefined: return { el: <Home /> };
    case 'learn': return { el: b ? <BlockPage key={b} blockId={Number(b)} /> : <Learn /> };
    case 'all': return { el: <AllPage /> };
    case 'custom': return { el: <Custom /> };
    case 'exam': return { el: <Exam /> };
    case 'quiz': return { el: <Quiz key={b} sessionKey={b} />, fullscreen: true };
    case 'result': return { el: <Result /> };
    case 'attempt': return { el: <Result key={b} attemptId={b} /> };
    case 'review': return { el: <Review key={b} attemptId={b} /> };
    case 'stats': return { el: <Stats /> };
    case 'history': return { el: <HistoryPage /> };
    case 'mistakes': return { el: <Mistakes /> };
    case 'favorites': return { el: <Favorites /> };
    default: return { el: <Home /> };
  }
}

export default function App() {
  const path = usePath();
  const { el, fullscreen } = route(path);
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  return (
    <div className="app">
      {el}
      {!fullscreen && <BottomNav path={path} />}
    </div>
  );
}
