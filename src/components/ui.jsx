import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { back } from '../lib/router.js';

export function Progress({ value, tone }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div className={'progress-fill' + (tone ? ' ' + tone : '')} style={{ width: v + '%' }} />
    </div>
  );
}

export function PageHeader({ title, backTo, right }) {
  return (
    <header className="page-head">
      {backTo !== undefined && (
        <button className="icon-btn" aria-label="Назад" onClick={() => back(backTo || '/')}>
          <ArrowLeft size={22} />
        </button>
      )}
      <h1>{title}</h1>
      {right}
    </header>
  );
}

export function Confirm({ title, text, confirmText, cancelText = 'Отмена', danger, onConfirm, onCancel }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="modal-back" onClick={onCancel}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p className="muted">{text}</p>
        <div className="modal-actions">
          <button className="btn ghost" onClick={onCancel}>{cancelText}</button>
          <button className={'btn ' + (danger ? 'danger' : 'primary')} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}

export const fmtDate = (ts) => new Date(ts).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const fmtTime = (ts) => new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
export const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
};
