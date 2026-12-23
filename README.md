# FILM!

## Установка

### PostgreSQL

Запустите PostgreSQL через Docker Compose из корня проекта:

```bash
docker compose up -d
```

При первом запуске контейнер создаст таблицы и загрузит тестовые фильмы и сеансы из SQL-файлов в `backend/test`.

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

Фронтенд запускается отдельно:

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
