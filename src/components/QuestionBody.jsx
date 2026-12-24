import RichText from './RichText.jsx';

export function QTable({ rows }) {
  return (
    <div className="qtable-wrap">
      <table className="qtable">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} colSpan={c.cs || 1} rowSpan={c.rs || 1}>
                  <RichText text={c.t} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Текст вопроса + таблицы данных (если есть). */
export default function QuestionBody({ q, as: Tag = 'p', className = 'q-text' }) {
  return (
    <>
      <Tag className={className}><RichText text={q.question} /></Tag>
      {q.tables && q.tables.map((t, i) => <QTable key={i} rows={t} />)}
    </>
  );
}
