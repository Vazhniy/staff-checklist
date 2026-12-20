# Чек-листы бара «На дне»

Веб-приложение для сотрудников: чек-листы открытия и закрытия, баллы, магазин, чат и задачи.
Сделано на React, данные хранятся в Supabase.

## Что нужно положить самому
- `public/logo.png` — логотип бара (его показывает приложение на экране входа и в шапке).

## Настройки (переменные окружения)
| Имя | Что это |
|---|---|
| `REACT_APP_SUPABASE_URL` | адрес проекта Supabase |
| `REACT_APP_SUPABASE_ANON_KEY` | публичный ключ anon из Supabase |

Где взять: Supabase → Project Settings → API.

## Запуск на своём компьютере
1. Установите Node.js (версия LTS): https://nodejs.org
2. Скопируйте `.env.example` в `.env` и впишите свои значения.
3. В папке проекта выполните `npm install`, затем `npm start`.

## Публикация на Render
Тип сервиса — Static Site.
- Build Command: `npm install && npm run build`
- Publish Directory: `build`
- Environment: две переменные из таблицы выше.

История изменений — в файле `CHANGELOG.md`.
