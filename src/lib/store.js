import { useSyncExternalStore } from 'react';
import questions from '../data/questions.json';
import { createCore, STORAGE_KEY } from './core.js';

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
let persistent = true;
const storage = (() => {
  try {
    localStorage.setItem('__t', '1');
    localStorage.removeItem('__t');
    return localStorage;
  } catch (e) {
    persistent = false; // LocalStorage запрещён (например, приватный режим): работаем из памяти
    return memory();
  }
})();
export const isPersistent = () => persistent;

export const core = createCore({ questions, storage });
export const QMAP = core.qmap;

// синхронизация между вкладками
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) core.reload(); });
}

export const useStore = () => useSyncExternalStore(core.subscribe, core.getState);
