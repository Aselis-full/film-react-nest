# FILM!

[Открыть Film! на сервере](http://film-sprint17-38.nomorepartiessite.ru/) · [Каталог фильмов через API](http://film-sprint17-38.nomorepartiessite.ru/api/afisha/films)

Киноафиша с каталогом фильмов, расписаниями и бронированием мест. Стек проекта включает React, NestJS, PostgreSQL и nginx.

## Запуск через Docker Compose

Из корня проекта скопируйте пример настроек в .env. Для запуска на сервере задайте собственные пароли. Значения DATABASE_USERNAME и DATABASE_PASSWORD должны совпадать с POSTGRES_USER и POSTGRES_PASSWORD. В DATABASE_URL используется имя сервиса database и имя базы из POSTGRES_DB. Внутренний порт API — 3000.

```bash
cp .env.example .env
docker compose up -d --build
docker compose ps -a
```

- [Сайт](http://localhost/) и [каталог фильмов](http://localhost/api/afisha/films) доступны через nginx на порту 80.
- [pgAdmin](http://127.0.0.1:8080/) доступен локально. Для входа используйте PGADMIN_DEFAULT_EMAIL и PGADMIN_DEFAULT_PASSWORD. Подключение к PostgreSQL из pgAdmin выполняется по адресу database:5432.
- PostgreSQL загружает таблицы, фильмы и расписания из backend/test при первом запуске с пустым томом. Данные и бронирования сохраняются в томе films-postgres.
- Контейнер frontend копирует готовую сборку в общий том и завершается с кодом 0. nginx раздаёт файлы из этого тома, обслуживает маршруты SPA и передаёт запросы /api/ и /content/ в backend.
- LOG_FORMAT выбирает dev, json или tskv. В Docker по умолчанию используется json.

## Деплой

GitHub Actions проверяет сборку контейнеров и публикует три образа в GHCR с тегом SHA коммита. Ветка main также обновляет тег latest. На сервере нужны Docker Compose, docker-compose.yml, файл .env и три SQL-файла в backend/test. Для закрытых образов войдите в GHCR с правом чтения пакетов.

```bash
docker compose pull
docker compose up -d --no-build
docker compose ps -a
```

Чтобы запустить конкретную версию, укажите её SHA в FILM_TAG в файле .env перед загрузкой образов. Для доступа к pgAdmin на сервере используйте SSH-туннель на порт 8080.

## Тестирование

```bash
cd backend
npm ci
npm run lint
npm test -- --runInBand
npm run build
```

Юнит-тесты проверяют контроллеры, форматы логов и выбор логгера. Сквозные тесты запускаются командой npm run test:e2e -- --runInBand с отдельной заполненной базой PostgreSQL. Они создают бронирования.

## Запуск без контейнеров

Сначала подготовьте локальный PostgreSQL и выполните SQL-файлы из backend/test в порядке prac.init.sql, prac.films.sql, prac.shedules.sql.

### Бэкенд

Перейдите в папку с исходным кодом бэкенда

`cd backend`

Установите зависимости (точно такие же, как в package-lock.json) помощью команд

`npm ci` или `yarn install --frozen-lockfile`

Создайте `.env` файл из примера `.env.example`, в нём укажите:

* `DATABASE_DRIVER` — `postgres`;
* `DATABASE_URL` — адрес базы, например `postgres://localhost:5432/films`;
* `DATABASE_USERNAME` и `DATABASE_PASSWORD` — учётные данные PostgreSQL;
* `PORT` - порт бэкенда, по умолчанию `3000`.

PostgreSQL должна быть запущена.

Запустите бэкенд:

`npm run start:dev`

Фронтенд запускается отдельно. Для подключения к локальному API задайте VITE_API_URL=http://localhost:3000/api/afisha и VITE_CDN_URL=http://localhost:3000/content/afisha в frontend/.env.

```bash
cd frontend
npm ci
npm run dev
```

Бэкенд предоставляет API по адресу `/api/afisha`, а статические афиши — по адресу `/content/afisha`.

Для проверки запустите API-сценарии ниже.

## Проверка API

Запустите backend и тестовую базу, затем в отдельной папке выполните:

```bash
git clone https://git.sourcecraft.dev/practicum/tests-back-to-the-film.git
cd tests-back-to-the-film
BASE_URL=http://localhost:3000/api/afisha/ bash api/run.sh
```

Нужен Node.js 18 или новее. Проверки изменяют данные: используйте отдельную тестовую базу. Результаты выводятся в консоль и `api/test-results/results.json`.
