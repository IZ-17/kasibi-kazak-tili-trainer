/* Ядро логики тренажёра: без React и без обращения к window.
   Данные и хранилище передаются снаружи, поэтому код легко тестируется в Node. */

export const STORAGE_KEY = 'kasibi-kazak-tili:v1'; // отдельный ключ: на одном github.io-домене разные сайты не делят прогресс
export const EXAM_SIZE = 40;
export const MIN_FOR_HARDEST = 5; // минимум изученных вопросов в блоке, чтобы он мог стать «самым сложным»

export const MODE_LABEL = {
  exam: 'Экзамен',
  all: 'Все вопросы',
  custom: 'Свой тест',
  mistakes: 'Повторение ошибок',
  favorites: 'Избранные',
};

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const fresh = () => ({
  version: 1,
  answers: {}, // { [questionId]: { last: boolean, c: правильных, w: неправильных, ts } }  — последний ответ по каждому вопросу
  favorites: [],
  history: [], // независимые снимки завершённых попыток — никогда не пересчитываются
  sessions: {}, // незавершённые прохождения: 'learn-<блок>' и 'active'
  lastResult: null,
  lastLearn: null, // номер блока, в котором обучались последний раз
});

export function createCore({ questions, storage, rnd = Math.random, now = Date.now }) {
  const qmap = new Map(questions.map((q) => [q.id, q]));
  const allIds = questions.map((q) => q.id);
  const blockCount = Math.max(...questions.map((q) => q.blockId));
  const blocks = Array.from({ length: blockCount }, (_, i) => allIds.filter((id) => qmap.get(id).blockId === i + 1));
  const letterOf = (answerId) => answerId.slice(-1);
  const isCorrectLetter = (qid, letter) => letterOf(qmap.get(qid).correctAnswerId) === letter;

  // ---------- хранение ----------
  function load() {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return fresh();
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return fresh();
      return { ...fresh(), ...d };
    } catch (e) {
      return fresh();
    }
  }
  let state = load();
  const subs = new Set();
  let saveOk = true;
  function commit(next) {
    state = next;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next));
      saveOk = true;
    } catch (e) {
      saveOk = false; // переполнение/запрет LocalStorage — работаем из памяти
    }
    subs.forEach((f) => f());
  }
  const uid = () => now().toString(36) + Math.floor(rnd() * 1e6).toString(36);

  // ---------- выборки ----------
  function mistakeIds(st = state) {
    return Object.keys(st.answers)
      .map(Number)
      .filter((id) => qmap.has(id) && st.answers[id].last === false)
      .sort((a, b) => st.answers[b].ts - st.answers[a].ts);
  }

  function computeStats(st = state) {
    const ids = Object.keys(st.answers).map(Number).filter((id) => qmap.has(id));
    const studied = ids.length;
    const correctNow = ids.filter((id) => st.answers[id].last).length;
    const blockStats = blocks.map((bids, i) => {
      const done = bids.filter((id) => st.answers[id]);
      const c = done.filter((id) => st.answers[id].last).length;
      return {
        id: i + 1,
        total: bids.length,
        studied: done.length,
        correct: c,
        wrong: done.length - c,
        accuracy: done.length ? Math.round((c / done.length) * 100) : null,
        progress: Math.round((done.length / bids.length) * 100),
      };
    });
    const cand = blockStats.filter((b) => b.studied >= MIN_FOR_HARDEST);
    const hardest = cand.length
      ? cand.reduce((m, b) => (b.accuracy < m.accuracy || (b.accuracy === m.accuracy && b.wrong > m.wrong) ? b : m))
      : null;
    const exams = st.history.filter((h) => h.mode === 'exam');
    const lastExam = exams.reduce((m, h) => (!m || h.ts > m.ts ? h : m), null);
    return {
      total: allIds.length,
      studied,
      correctNow,
      wrongNow: studied - correctNow,
      accuracy: studied ? Math.round((correctNow / studied) * 100) : null, // вариант Б: по последнему ответу на каждый изученный вопрос
      progress: Math.round((studied / allIds.length) * 100),
      blocks: blockStats,
      hardest,
      examCount: exams.length,
      bestExam: exams.length ? Math.max(...exams.map((h) => h.percent)) : null,
      lastExam: lastExam ? lastExam.percent : null,
    };
  }

  // ---------- сессии ----------
  function buildOrder(config) {
    let ids = [];
    switch (config.mode) {
      case 'learn':
        ids = config.orderType === 'random' ? shuffle(blocks[config.blockId - 1], rnd) : blocks[config.blockId - 1].slice();
        break;
      case 'exam':
        ids = shuffle(allIds, rnd).slice(0, Math.min(EXAM_SIZE, allIds.length));
        break;
      case 'all':
        ids = config.orderType === 'random' ? shuffle(allIds, rnd) : allIds.slice();
        break;
      case 'custom': {
        const n = Math.max(1, Math.min(allIds.length, Math.floor(Number(config.count)) || 1));
        ids = shuffle(allIds, rnd).slice(0, n);
        break;
      }
      case 'mistakes':
        ids = config.ids ? config.ids.filter((id) => qmap.has(id)) : shuffle(mistakeIds(), rnd);
        break;
      case 'favorites':
        ids = shuffle(state.favorites.filter((id) => qmap.has(id)), rnd);
        break;
      default:
    }
    return [...new Set(ids)]; // внутри одного теста повторов быть не может
  }

  const sessionKey = (config) =>
    config.mode === 'learn' ? `learn-${config.blockId}` : config.single ? 'single' : 'active'; // 'single' — повтор одного вопроса, не затирает незавершённый тест

  /** Если запуск нового теста затрёт незавершённый, в котором уже есть ответы, — возвращает его описание. */
  function conflictFor(config) {
    const s = state.sessions[sessionKey(config)];
    if (!s) return null;
    const answered = Object.keys(s.chosen).length;
    return answered > 0 ? { key: s.key, mode: s.mode, label: s.label, answered, total: s.order.length } : null;
  }

  function startSession(config) {
    const order = buildOrder(config);
    if (!order.length) return null;
    const learn = config.mode === 'learn';
    const key = sessionKey(config);
    const shuf = {};
    order.forEach((id) => (shuf[id] = shuffle(qmap.get(id).answers.map((a) => a.id), rnd)));
    const session = {
      key,
      mode: config.mode,
      label: learn ? `Блок ${config.blockId}` : MODE_LABEL[config.mode],
      config,
      order,
      shuf,
      index: 0,
      chosen: {},
      startedAt: now(),
      deferred: config.mode === 'exam', // в экзамене результат ответов фиксируется только по завершении
      noHistory: !!config.single, // повтор одного вопроса из «Моих ошибок» не засоряет историю
    };
    commit({
      ...state,
      sessions: { ...state.sessions, [key]: session },
      lastLearn: learn ? config.blockId : state.lastLearn,
    });
    return key;
  }

  function applyAnswer(answers, qid, correct, ts) {
    const prev = answers[qid] || { c: 0, w: 0 };
    return { ...answers, [qid]: { last: correct, c: prev.c + (correct ? 1 : 0), w: prev.w + (correct ? 0 : 1), ts } };
  }

  function chooseAnswer(key, answerId) {
    const s = state.sessions[key];
    if (!s) return false;
    const qid = s.order[s.index];
    if (s.chosen[qid]) return false; // ответ изменить нельзя
    if (!s.shuf[qid].includes(answerId)) return false;
    const correct = answerId === qmap.get(qid).correctAnswerId; // сравнение по идентификатору, не по позиции
    commit({
      ...state,
      answers: s.deferred ? state.answers : applyAnswer(state.answers, qid, correct, now()),
      sessions: { ...state.sessions, [key]: { ...s, chosen: { ...s.chosen, [qid]: answerId } } },
    });
    return true;
  }

  function finish(key) {
    const s = state.sessions[key];
    const ts = now();
    const items = s.order.map((qid) => [qid, letterOf(s.chosen[qid])]);
    const correct = items.filter(([qid, l]) => isCorrectLetter(qid, l)).length;
    const attempt = {
      id: uid(),
      ts,
      mode: s.mode,
      label: s.label,
      config: s.config,
      total: items.length,
      correct,
      percent: Math.round((correct / items.length) * 100),
      items,
    };
    let answers = state.answers;
    if (s.deferred) items.forEach(([qid, l]) => (answers = applyAnswer(answers, qid, isCorrectLetter(qid, l), ts)));
    const sessions = { ...state.sessions };
    delete sessions[key];
    commit({
      ...state,
      answers,
      sessions,
      history: s.noHistory ? state.history : [...state.history, attempt],
      lastResult: attempt,
    });
    return attempt;
  }

  /** Переход к следующему вопросу. Возвращает попытку, если тест завершён, иначе null. */
  function nextQuestion(key) {
    const s = state.sessions[key];
    if (!s) return null;
    const qid = s.order[s.index];
    if (!s.chosen[qid]) return null; // пока не выбран ответ — двигаться нельзя
    if (s.index + 1 < s.order.length) {
      commit({ ...state, sessions: { ...state.sessions, [key]: { ...s, index: s.index + 1 } } });
      return null;
    }
    return finish(key);
  }

  function discardSession(key) {
    const sessions = { ...state.sessions };
    delete sessions[key];
    commit({ ...state, sessions });
  }

  function toggleFavorite(id) {
    const has = state.favorites.includes(id);
    commit({ ...state, favorites: has ? state.favorites.filter((x) => x !== id) : [...state.favorites, id] });
  }

  /** Сброс статистики. Избранное сохраняется. */
  function resetStats() {
    commit({ ...fresh(), favorites: state.favorites });
  }

  function attemptWrongIds(attempt) {
    return attempt.items.filter(([qid, l]) => !isCorrectLetter(qid, l)).map(([qid]) => qid);
  }

  /** Куда ведёт кнопка «Продолжить» в режиме обучения. */
  function learnContinue() {
    const b = state.lastLearn;
    if (!b) return { started: false, to: '/learn', info: null };
    const s = state.sessions[`learn-${b}`];
    if (s) return { started: true, to: `/quiz/learn-${b}`, info: `Блок ${b} · вопрос ${s.index + 1} из ${s.order.length}` };
    const next = (b % blockCount) + 1;
    return { started: true, to: `/learn/${next}`, info: `Следующий: блок ${next}` };
  }

  function reload() {
    state = load();
    subs.forEach((f) => f());
  }

  return {
    qmap, allIds, blocks, blockCount,
    getState: () => state,
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    isSaved: () => saveOk,
    reload, mistakeIds, computeStats, conflictFor, startSession, chooseAnswer, nextQuestion,
    discardSession, toggleFavorite, resetStats, attemptWrongIds, learnContinue, isCorrectLetter,
  };
}
