import { fmtDate, fmtTime } from './ui.jsx';

/** Список завершённых попыток, сгруппированный по датам. */
export default function HistoryList({ items }) {
  const sorted = [...items].sort((a, b) => b.ts - a.ts);
  const groups = [];
  sorted.forEach((h) => {
    const d = fmtDate(h.ts);
    const g = groups[groups.length - 1];
    if (g && g.date === d) g.items.push(h);
    else groups.push({ date: d, items: [h] });
  });
  return (
    <div>
      {groups.map((g) => (
        <section key={g.date}>
          <h3 className="section-title">{g.date}</h3>
          <div className="stack">
            {g.items.map((h) => (
              <a key={h.id} href={`#/attempt/${h.id}`} className="card hist-row">
                <div className="hist-main">
                  <div className="strong">{h.label}</div>
                  <div className="muted small">{fmtTime(h.ts)} · {h.correct} из {h.total}</div>
                </div>
                <div className={'hist-pct ' + (h.percent >= 70 ? 'ok' : h.percent >= 50 ? 'mid' : 'bad')}>{h.percent}%</div>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
