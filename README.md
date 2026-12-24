# Кәсіби қазақ тілі — тест тренажёры (PWA)

300 тест сұрағы, 6 блок по 50 вопросов, обучение, экзамен (40 вопросов), статистика, ошибки, избранное и история.
React + Vite, без бэкенда. Данные хранятся в LocalStorage. Офлайн-режим доступен после первого открытия.

## Запуск
```bash
npm install
npm run dev
npm test
npm run build
```

## Публикация на GitHub Pages
1. Создайте новый репозиторий и загрузите содержимое этой папки в корень ветки `main`.
2. В Settings → Pages выберите GitHub Actions.
3. Запустите workflow Deploy to GitHub Pages. После этого каждый push в `main` будет публиковать обновления.
4. В `vite.config.js` используется `base: './'`, поэтому проект подходит для GitHub Pages в любом репозитории.

## Где что менять
- Название: `src/config.js`, `index.html`, `public/manifest.webmanifest`.
- Вопросы: `src/data/questions.json`.
- Формат вопроса: `id`, `blockId`, `question`, `answers[{id,text}]`, `correctAnswerId`.
- Блоки сформированы по 50 вопросов подряд.

## Важно
Для этого сайта используются отдельные ключи LocalStorage и Service Worker cache, чтобы прогресс и офлайн-кэш не пересекались с другими сайтами на том же `github.io` домене.
